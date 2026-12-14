import os
from dotenv import load_dotenv

from langchain_core.documents import Document
from langchain_core.output_parsers import StrOutputParser, PydanticOutputParser
from langchain_core.prompts import PromptTemplate, ChatPromptTemplate
from langchain_core.runnables import (
    RunnableSequence,
    RunnableParallel,
    RunnablePassthrough,
    RunnableLambda,
    RunnableBranch,
)

# Optional LangChain text splitters (with pure-Python fallback if not installed in active venv)
try:
    from langchain_text_splitters import (
        RecursiveCharacterTextSplitter,
        CharacterTextSplitter,
        MarkdownHeaderTextSplitter,
        HTMLHeaderTextSplitter,
        Language,
    )
    HAS_LC_SPLITTERS = True
except ImportError:
    HAS_LC_SPLITTERS = False

# ============================================================
# LOAD ENVIRONMENT VARIABLES
# ============================================================

load_dotenv()


# ============================================================
# 1. MODEL INITIALIZATION (Groq / HuggingFace / OpenAI / Ollama)
# ============================================================

def _is_valid_key(val: str | None) -> bool:
    if not val:
        return False
    cleaned = val.strip()
    return bool(cleaned) and not cleaned.startswith("your_")


LANGUAGE_NAME_MAP = {
    "en": "English",
    "hi": "Hindi",
    "es": "Spanish",
    "fr": "French",
    "de": "German",
    "ar": "Arabic",
    "ja": "Japanese",
    "pt": "Portuguese",
}


def resolve_language_name(lang_code: str | None) -> str:
    if not lang_code:
        return "English"
    return LANGUAGE_NAME_MAP.get(lang_code.lower().strip(), "English")


def get_chat_model(temperature: float = 0.4, model_name: str = "openai/gpt-oss-20b"):
    # If you have a Groq API key then:
    groq_key = os.getenv("GROQ_API_KEY")
    if _is_valid_key(groq_key):
        from langchain_groq import ChatGroq
        model = ChatGroq(
            model_name=model_name,
            temperature=temperature,
            groq_api_key=groq_key,
        )
        return model

    # If you have an HF API key then:
    hf_key = os.getenv("HF_API_KEY") or os.getenv("HF_TOKEN")
    if _is_valid_key(hf_key):
        from langchain_huggingface import ChatHuggingFace, HuggingFaceEndpoint
        llm = HuggingFaceEndpoint(
            repo_id="meta-llama/Llama-3.1-8B-Instruct",
            task="text-generation",
            temperature=temperature,
            huggingfacehub_api_token=hf_key,
        )
        model = ChatHuggingFace(llm=llm)
        return model

    # If you have an OpenAI API key then:
    openai_key = os.getenv("OPENAI_API_KEY")
    if _is_valid_key(openai_key):
        from langchain_openai import ChatOpenAI
        model = ChatOpenAI(temperature=temperature)
        return model

    return None


def get_candidate_chat_models(temperature: float = 0.4) -> list:
    groq_key = os.getenv("GROQ_API_KEY")
    if _is_valid_key(groq_key):
        from langchain_groq import ChatGroq
        return [
            ChatGroq(model_name=m, temperature=temperature, groq_api_key=groq_key)
            for m in (
                "openai/gpt-oss-120b",
                "openai/gpt-oss-20b",
                "qwen/qwen3.8-27b",
            )
        ]
    single = get_chat_model(temperature=temperature)
    return [single] if single is not None else []


# ============================================================
# 2. TEXT SPLITTING & VECTOR STORE RAG (Chroma + Sklearn Fallback)
# ============================================================

def split_text_into_chunks(
    text: str,
    chunk_size: int = 600,
    chunk_overlap: int = 80,
) -> list[str]:
    """
    Uses `RecursiveCharacterTextSplitter` when `langchain_text_splitters` is installed,
    or falls back to paragraph/word-based splitting (from RAG/2.text_splitters_chunking).
    """
    if HAS_LC_SPLITTERS:
        splitter = RecursiveCharacterTextSplitter(
            chunk_size=chunk_size,
            chunk_overlap=chunk_overlap,
            separators=["\n\n", "\n", " ", ""],
        )
        return splitter.split_text(text)

    # Pure Python paragraph + sliding window splitter fallback
    paragraphs = [p.strip() for p in text.split("\n\n") if p.strip()]
    chunks = []
    current = ""
    for para in paragraphs:
        if len(current) + len(para) + 2 <= chunk_size:
            current = f"{current}\n\n{para}".strip()
        else:
            if current:
                chunks.append(current)
            if len(para) <= chunk_size:
                current = para
            else:
                step = max(100, chunk_size - chunk_overlap)
                for i in range(0, len(para), step):
                    chunks.append(para[i : i + chunk_size])
                current = ""
    if current:
        chunks.append(current)
    return chunks or [text]


_cached_embedding = None


def get_embedding_model():
    global _cached_embedding
    if _cached_embedding is not None:
        return _cached_embedding

    try:
        from langchain_huggingface import HuggingFaceEmbeddings
        _cached_embedding = HuggingFaceEmbeddings(
            model_name="sentence-transformers/all-MiniLM-L6-v2",
            model_kwargs={"local_files_only": True},
        )
        return _cached_embedding
    except Exception:
        return None


def build_chroma_rag_context(
    text: str,
    collection_name: str = "summora_docs",
    query: str = "Extract core themes, key findings, timeline, and conclusions",
    chunk_size: int = 600,
    chunk_overlap: int = 80,
    k: int = 4,
) -> str:
    # --------------------------------------------------
    # Step 1: Split text into chunks
    # --------------------------------------------------
    chunks = split_text_into_chunks(
        text=text,
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
    )

    if not chunks:
        return text

    # Convert chunks into LangChain Document objects
    docs = [
        Document(
            page_content=chunk,
            metadata={"chunk_index": i + 1, "source": collection_name},
        )
        for i, chunk in enumerate(chunks)
    ]

    # --------------------------------------------------
    # Step 2: Try Chroma + HuggingFaceEmbeddings if installed
    # --------------------------------------------------
    try:
        from langchain_chroma import Chroma

        embedding = get_embedding_model()
        if embedding is not None:
            vector_store = Chroma(
                collection_name=collection_name,
                embedding_function=embedding,
                persist_directory="./chroma_db",
            )
            vector_store.add_documents(docs)

            matched_docs = vector_store.similarity_search(query=query, k=min(k, len(docs)))
            if matched_docs:
                return "\n\n".join(doc.page_content for doc in matched_docs)
    except Exception:
        pass

    # --------------------------------------------------
    # Step 3: Fast Vector Similarity Search using scikit-learn TF-IDF
    # --------------------------------------------------
    if len(chunks) > k:
        try:
            from sklearn.feature_extraction.text import TfidfVectorizer
            from sklearn.metrics.pairwise import cosine_similarity

            vectorizer = TfidfVectorizer(stop_words="english")
            tfidf_matrix = vectorizer.fit_transform(chunks + [query])
            sims = cosine_similarity(tfidf_matrix[-1], tfidf_matrix[:-1]).flatten()
            top_indices = sorted(sims.argsort()[-k:][::-1])
            return "\n\n".join(chunks[idx] for idx in top_indices)
        except Exception:
            pass

    return "\n\n".join(chunks[:k])


# ============================================================
# 3. MASTER LANGCHAIN RUNNABLE PIPELINE FOR STUDIO OUTPUT
#    Uses:
#    - `model.with_structured_output(LLMStudioOutput)`
#    - `PydanticOutputParser(pydantic_object=LLMStudioOutput)` fallback
# ============================================================

def run_studio_structured_chain(
    rag_context: str,
    tool_name: str,
    summary_style: str = "detailed",
    target_language: str = "en",
):
    from schemas import LLMStudioOutput

    models = get_candidate_chat_models(temperature=0.4)
    if not models:
        return None

    lang_name = resolve_language_name(target_language)
    safe_context = rag_context[:4200]

    # --------------------------------------------------
    # 1. Create Pydantic Output Parser
    # --------------------------------------------------
    parser = PydanticOutputParser(pydantic_object=LLMStudioOutput)

    # --------------------------------------------------
    # 2. Create PromptTemplate with partial_variables
    # --------------------------------------------------
    prompt = PromptTemplate(
        template="""You are an expert AI synthesis assistant for Summora ({tool_name}).
Analyze the following RAG context and generate a complete structured studio output.

CRITICAL LANGUAGE INSTRUCTION:
- You MUST write the ENTIRE output (`doc_title`, `summary_overview`, `timeline_sections`, `review_tips`, `qa_items`, `final_recap`, `infographic`, `mindmap`, `initial_notes`) strictly in {target_language} (even if the source transcript/text is in Hindi or another language, translate all concepts into fluent {target_language}!).

SUMMARY STYLE RULES FOR `summary_overview` (Summary Style = {summary_style}):
- If `summary_style` is "short": Write **5 to 6 comprehensive paragraphs** (separated by `\\n\\n`), clearly explaining the foundational context, core concepts, key mechanisms, and practical takeaways.
- If `summary_style` is "detailed": Write a **minimum of 10 comprehensive paragraphs** (separated by `\\n\\n`), focusing on explaining each concept, technical mechanism, architecture, step-by-step workflow, and real-world example in full depth.
- If `summary_style` is "bullets": Organize `summary_overview` by **Concept Sub-Headings and Bullet Points** for each concept (e.g., `**1. Concept Sub-Heading**\\n• Detailed point explaining this concept...\\n• Second point...\\n\\n**2. Next Concept Sub-Heading**\\n• Detailed point...`).

HOW THE TIMELINE BLOCKS SCALE (`timeline_sections`):
- Block length is `max(5 min, video length ÷ 48)`, rounded up to whole minutes:
  * 30 min -> 6 blocks (5 min each)
  * 1 hour -> 12 blocks (5 min each)
  * 2 hours -> 24 blocks (5 min each)
  * 4 hours -> 40 blocks (6 min each)
  * 8 hours -> 44 blocks (11 min each)
  * 10 hours -> 47 blocks (13 min each)
- For non-video documents/text, divide the document into comprehensive conceptual sections.
- Every entry in `timeline_sections` MUST include `range`, `title`, a detailed multi-sentence paragraph in `summary`, 3 to 4 detailed `bullets`, and a `conclusion`.

Additional Studio Specifications:
- Output Language: {target_language}
- Highlight 5-8 key concepts inside `summary_overview` using **bold** markdown.
- Provide 4 to 5 `review_tips` (Quick Review Tips / Self-Test Exercises).
- Provide 4 to 5 `qa_items` (Question & Answer pairs).
- Provide a comprehensive `final_recap` paragraph at the end.
- Provide `infographic` with 4 metrics, 4 pillars (with pct 10-100), and a process_flow string.
- Provide 4 `mindmap` branches, each with 3-4 children.
- Provide 3 `initial_notes` with tag, title, and body.

Source Context:
{context}

{format_instructions}
""",
        input_variables=["tool_name", "summary_style", "target_language", "context"],
        partial_variables={"format_instructions": parser.get_format_instructions()},
    )

    simple_prompt = PromptTemplate(
        template="""Analyze the following source for {tool_name} in {summary_style} style.
CRITICAL RULE: Write the entire response strictly in {target_language} (translate from Hindi or any other source language into fluent {target_language}).

SUMMARY STYLE RULES FOR `summary_overview` (current style: {summary_style}):
- "short" -> Write 5 to 6 full paragraphs (separated by `\\n\\n`) explaining the key concepts.
- "detailed" -> Write a MINIMUM of 10 comprehensive paragraphs (separated by `\\n\\n`), focusing on explaining each concept, mechanism, and example in depth.
- "bullets" -> Use bold Sub-Headings for each concept (`**1. Concept Title**`) followed by bullet points (`• ...`) explaining each aspect of that concept.

HOW TIMELINE BLOCKS SCALE (`timeline_sections`):
- Block length is `max(5 min, video length ÷ 48)` rounded up to whole minutes (30m=6 blocks of 5m, 1h=12 blocks of 5m, 2h=24 blocks of 5m, 4h=40 blocks of 6m, 8h=44 blocks of 11m, 10h=47 blocks of 13m).
- Each block must have `range`, `title`, a detailed paragraph `summary`, 3-4 `bullets`, and `conclusion`.
- Also return `review_tips`, `qa_items`, `final_recap`, `infographic`, `mindmap`, and `initial_notes`.

Source Context:
{context}
""",
        input_variables=["tool_name", "summary_style", "target_language", "context"],
    )

    for model in models:
        try:
            structured_model = model.with_structured_output(LLMStudioOutput)
            chain = simple_prompt | structured_model
            result = chain.invoke(
                {
                    "tool_name": tool_name,
                    "summary_style": summary_style,
                    "target_language": lang_name,
                    "context": safe_context,
                }
            )
            if isinstance(result, LLMStudioOutput):
                return result
        except Exception:
            pass

        try:
            chain = prompt | model | parser
            result = chain.invoke(
                {
                    "tool_name": tool_name,
                    "summary_style": summary_style,
                    "target_language": lang_name,
                    "context": safe_context,
                }
            )
            if isinstance(result, LLMStudioOutput):
                return result
        except Exception:
            pass

    return None
