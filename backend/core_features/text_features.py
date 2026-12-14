import os
from typing import Optional
from dotenv import load_dotenv

from langchain_core.output_parsers import StrOutputParser, PydanticOutputParser
from langchain_core.prompts import PromptTemplate
from langchain_core.runnables import (
    RunnableSequence,
    RunnableParallel,
    RunnablePassthrough,
    RunnableLambda,
    RunnableBranch,
)
try:
    from langchain_text_splitters import (
        MarkdownHeaderTextSplitter,
        RecursiveCharacterTextSplitter,
    )
    _HAS_MD_SPLITTER = True
except ImportError:
    _HAS_MD_SPLITTER = False

from schemas import LLMStudioOutput
from core_features.base_rag import (
    get_chat_model,
    build_chroma_rag_context,
    run_studio_structured_chain,
)

load_dotenv()

# If you have an OpenAI API key then:
# from langchain_openai import ChatOpenAI
# model = ChatOpenAI()

# If you have a Groq API key then:
# from langchain_groq import ChatGroq
# model = ChatGroq(
#     model_name="openai/gpt-oss-20b",
#     temperature=0.7,
#     groq_api_key=os.getenv("GROQ_API_KEY")
# )

# If you have an HF API key then:
# from langchain_huggingface import ChatHuggingFace, HuggingFaceEndpoint
# llm = HuggingFaceEndpoint(
#     repo_id="meta-llama/Llama-3.1-8B-Instruct",
#     task="text-generation",
#     temperature=0.7,
#     huggingfacehub_api_token=os.getenv("HF_API_KEY"),
# )
# model = ChatHuggingFace(llm=llm)


# --------------------------------------------------
# [SECTION 1] RAG PIPELINE: MARKDOWN HEADER + CHROMA VECTOR STORE
# --------------------------------------------------

def build_text_rag_context(raw_text: str) -> str:
    # 1. Split by Markdown headers if headings exist
    if _HAS_MD_SPLITTER:
        headers_to_split_on = [
            ("#", "Header 1"),
            ("##", "Header 2"),
            ("###", "Header 3"),
        ]
        md_splitter = MarkdownHeaderTextSplitter(headers_to_split_on=headers_to_split_on)
        md_chunks = md_splitter.split_text(raw_text)

        combined_text = (
            "\n\n".join(chunk.page_content for chunk in md_chunks)
            if md_chunks
            else raw_text
        )
    else:
        combined_text = raw_text

    # 2. If document has > 300 words, index in Chroma and retrieve top chunks
    if len(combined_text.split()) > 300:
        return build_chroma_rag_context(
            text=combined_text,
            collection_name="summora_text_tool",
            query="Core themes, key arguments, quantitative metrics, and conclusions",
            chunk_size=600,
            chunk_overlap=80,
            k=4,
        )

    return combined_text


# --------------------------------------------------
# [SECTION 2] LANGCHAIN RUNNABLES & STRUCTURED OUTPUT
# --------------------------------------------------

async def run_text_genai_tools(
    rag_context: str,
    summary_style: str = "short",
    target_language: str = "en",
) -> Optional[LLMStudioOutput]:
    model = get_chat_model(temperature=0.5)
    if model is None:
        return None

    parser = StrOutputParser()

    # Prompt to condense very long text (> 300 words) using RunnableBranch
    condense_prompt = PromptTemplate(
        template="Summarize the following text while keeping all key facts, headings, and conclusions:\n{text}",
        input_variables=["text"],
    )

    branch_chain = RunnableBranch(
        (lambda x: len(x.split()) > 500, condense_prompt | model | parser),
        RunnablePassthrough(),
    )

    try:
        processed_context = branch_chain.invoke(rag_context)
    except Exception:
        processed_context = rag_context

    # Run structured Pydantic chain for the 5 Studio Tabs
    return run_studio_structured_chain(
        rag_context=processed_context,
        tool_name="AI Text Summarizer",
        summary_style=summary_style,
        target_language=target_language,
    )
