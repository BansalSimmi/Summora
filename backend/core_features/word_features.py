import io
import os
from typing import Optional
from dotenv import load_dotenv

try:
    from langchain_text_splitters import RecursiveCharacterTextSplitter
except ImportError:
    RecursiveCharacterTextSplitter = None
from schemas import LLMStudioOutput
from core_features.base_rag import (
    build_chroma_rag_context,
    run_studio_structured_chain,
)

load_dotenv()


# --------------------------------------------------
# [SECTION 1] WORD (.DOCX) DOCUMENT PARSER / LOADER
# --------------------------------------------------

def extract_word_document(file_bytes: Optional[bytes], filename: str) -> str:
    if not file_bytes:
        return ""

    try:
        from docx import Document as DocxDocument

        doc = DocxDocument(io.BytesIO(file_bytes))
        blocks = [f"# {filename}"]

        # Extract paragraphs
        for para in doc.paragraphs:
            if para.text.strip():
                blocks.append(para.text.strip())

        # Extract tables
        for t_idx, table in enumerate(doc.tables, start=1):
            rows_text = []
            for row in table.rows:
                cells = [c.text.strip() for c in row.cells if c.text.strip()]
                if cells:
                    rows_text.append(" | ".join(cells))
            if rows_text:
                blocks.append(f"[Table {t_idx}]\n" + "\n".join(rows_text))

        return "\n\n".join(blocks)
    except Exception:
        return ""


# --------------------------------------------------
# [SECTION 2] RAG PIPELINE FOR WORD DOCUMENTS
# --------------------------------------------------

def build_word_rag_context(extracted_text: str) -> str:
    return build_chroma_rag_context(
        text=extracted_text,
        collection_name="summora_word_tool",
        query="Document sections, embedded tables, key metrics, and conclusions",
        chunk_size=650,
        chunk_overlap=80,
        k=4,
    )


# --------------------------------------------------
# [SECTION 3] GEN AI TOOLS (SUMMARY, INFOGRAPHIC, MINDMAP, NOTES)
# --------------------------------------------------

async def run_word_genai_tools(
    rag_context: str,
    summary_style: str = "short",
    target_language: str = "en",
) -> Optional[LLMStudioOutput]:
    return run_studio_structured_chain(
        rag_context=rag_context,
        tool_name="AI Word / Doc Summarizer",
        summary_style=summary_style,
        target_language=target_language,
    )
