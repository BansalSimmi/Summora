import io
import os
import tempfile
from typing import Optional
from dotenv import load_dotenv

try:
    from langchain_community.document_loaders import PyPDFLoader
    from langchain_text_splitters import CharacterTextSplitter, RecursiveCharacterTextSplitter
    _HAS_PDF_LOADER = True
except ImportError:
    _HAS_PDF_LOADER = False

from schemas import LLMStudioOutput
from core_features.base_rag import (
    build_chroma_rag_context,
    run_studio_structured_chain,
)

load_dotenv()


# --------------------------------------------------
# [SECTION 1] PDF LOADER (`PyPDFLoader` — adapted from RAG/1.Document_Loaders/PyPDF_Loader.py)
# --------------------------------------------------

def extract_pdf_document(file_bytes: Optional[bytes], filename: str) -> str:
    if not file_bytes:
        return ""

    # Method 1: LangChain PyPDFLoader using temporary file
    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp:
            tmp.write(file_bytes)
            tmp_path = tmp.name

        loader = PyPDFLoader(tmp_path)
        docs = loader.load()

        # Split documents using CharacterTextSplitter (from RAG/2.text_splitters_chunking/length_based/example.py)
        text_splitter = CharacterTextSplitter(chunk_size=1000, chunk_overlap=100, separator=" ")
        chunks = text_splitter.split_documents(docs)

        page_texts = [
            f"[Page {doc.metadata.get('page', i) + 1}]\n{doc.page_content.strip()}"
            for i, doc in enumerate(docs)
            if doc.page_content.strip()
        ]
        if page_texts:
            return f"# {filename} ({len(docs)} pages, {len(chunks)} chunks)\n\n" + "\n\n".join(page_texts)
    except Exception:
        pass
    finally:
        if tmp_path and os.path.exists(tmp_path):
            try:
                os.remove(tmp_path)
            except OSError:
                pass

    return ""


# --------------------------------------------------
# [SECTION 2] RAG PIPELINE FOR MULTI-PAGE PDFs (Chroma + HuggingFaceEmbeddings)
# --------------------------------------------------

def build_pdf_rag_context(extracted_text: str) -> str:
    return build_chroma_rag_context(
        text=extracted_text,
        collection_name="summora_pdf_tool",
        query="Research findings, page breakdown, methodology, quantitative results, and conclusion",
        chunk_size=800,
        chunk_overlap=100,
        k=4,
    )


# --------------------------------------------------
# [SECTION 3] GEN AI TOOLS (SUMMARY, INFOGRAPHIC, MINDMAP, NOTES)
# --------------------------------------------------

async def run_pdf_genai_tools(
    rag_context: str,
    summary_style: str = "short",
    target_language: str = "en",
) -> Optional[LLMStudioOutput]:
    return run_studio_structured_chain(
        rag_context=rag_context,
        tool_name="AI PDF Summarizer",
        summary_style=summary_style,
        target_language=target_language,
    )
