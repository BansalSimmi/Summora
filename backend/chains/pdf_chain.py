"""
INTEGRATION LAYER — TOOL 04: AI PDF SUMMARIZER (`backend/chains/pdf_chain.py`)
==============================================================================
FastAPI Route: `POST /api/tools/pdf` -> calls `run_pdf_chain(...)`
Core Features File: `backend/core_features/pdf_features.py`
"""

from typing import Optional
from schemas import LLMStudioOutput, StudioResponse
from core_features.pdf_features import (
    extract_pdf_document,
    build_pdf_rag_context,
    run_pdf_genai_tools,
)
from chains.mock_helper import build_starter_studio_response


async def run_pdf_chain(
    file_bytes: Optional[bytes],
    filename: str,
    raw_text: str,
    summary_style: str = "short",
    translate_enabled: bool = False,
    target_language: str = "en",
) -> StudioResponse:
    target_lang = target_language if translate_enabled else "en"

    # ------------------------------------------------------------------
    # STEP 1: PDF PAGE & TABLE EXTRACTOR (`pypdf` / `PyPDFLoader`)
    # Edit in: `backend/core_features/pdf_features.py` -> `extract_pdf_document`
    # ------------------------------------------------------------------
    extracted_text = (
        extract_pdf_document(file_bytes, filename)
        or raw_text.strip()
        or f"# Extracted PDF Content: {filename}\n\n"
        "Page 1: Human intelligence represents the multidimensional capacity to acquire knowledge, "
        "reason logically, adapt to novel environments, and recognize complex patterns.\n\n"
        "Page 2: The cerebral cortex and its synaptic networks continuously reorganize through "
        "neuroplasticity, enabling lifelong cognitive adaptation and problem-solving."
    )

    # ------------------------------------------------------------------
    # STEP 2: RAG PIPELINE OVER PDF PAGES
    # Edit in: `backend/core_features/pdf_features.py` -> `build_pdf_rag_context`
    # ------------------------------------------------------------------
    rag_context = build_pdf_rag_context(extracted_text)

    # ------------------------------------------------------------------
    # STEP 3: LANGCHAIN & GEN AI TOOLS (Summary, Infographic, MindMap, Notes)
    # Edit in: `backend/core_features/pdf_features.py` -> `run_pdf_genai_tools`
    # ------------------------------------------------------------------
    llm_output: LLMStudioOutput | None = await run_pdf_genai_tools(
        rag_context=rag_context,
        summary_style=summary_style,
        target_language=target_lang,
    )

    # ------------------------------------------------------------------
    # STEP 4: RETURN PYDANTIC `StudioResponse` TO FASTAPI & REACT FRONTEND
    # ------------------------------------------------------------------
    if llm_output is not None:
        return StudioResponse(
            **llm_output.model_dump(),
            tool_id="pdf",
            extracted_source_text=extracted_text,
            source_badge=f"PDF Document · {filename}",
            word_count=len(extracted_text.split()),
            language=target_lang,
        )

    return build_starter_studio_response(
        tool_id="pdf",
        source_text=extracted_text,
        summary_style=summary_style,
        target_language=target_lang,
        custom_title=filename or "Research_Paper.pdf",
        source_badge=f"PDF Document · {filename}",
    )
