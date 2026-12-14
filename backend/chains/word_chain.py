"""
INTEGRATION LAYER — TOOL 03: AI WORD / DOC SUMMARIZER (`backend/chains/word_chain.py`)
======================================================================================
FastAPI Route: `POST /api/tools/word` -> calls `run_word_chain(...)`
Core Features File: `backend/core_features/word_features.py`
"""

from typing import Optional
from schemas import LLMStudioOutput, StudioResponse
from core_features.word_features import (
    extract_word_document,
    build_word_rag_context,
    run_word_genai_tools,
)
from chains.mock_helper import build_starter_studio_response


async def run_word_chain(
    file_bytes: Optional[bytes],
    filename: str,
    raw_text: str,
    summary_style: str = "short",
    translate_enabled: bool = False,
    target_language: str = "en",
) -> StudioResponse:
    target_lang = target_language if translate_enabled else "en"

    # ------------------------------------------------------------------
    # STEP 1: WORD (.DOCX) DOCUMENT EXTRACTOR / LOADER
    # Edit in: `backend/core_features/word_features.py` -> `extract_word_document`
    # ------------------------------------------------------------------
    extracted_text = (
        extract_word_document(file_bytes, filename)
        or raw_text.strip()
        or f"# Extracted Word Document: {filename}\n\n"
        "Section 1: Executive Overview — Human intelligence and enterprise knowledge systems rely on "
        "structured document comprehension, combining analytical reasoning with contextual judgment.\n\n"
        "Section 2: Key Findings — Multi-dimensional synthesis reduces review time by 73% while preserving "
        "89% of critical quantitative metrics across tables and sections."
    )

    # ------------------------------------------------------------------
    # STEP 2: RAG PIPELINE OVER WORD DOCUMENT
    # Edit in: `backend/core_features/word_features.py` -> `build_word_rag_context`
    # ------------------------------------------------------------------
    rag_context = build_word_rag_context(extracted_text)

    # ------------------------------------------------------------------
    # STEP 3: LANGCHAIN & GEN AI TOOLS (Summary, Infographic, MindMap, Notes)
    # Edit in: `backend/core_features/word_features.py` -> `run_word_genai_tools`
    # ------------------------------------------------------------------
    llm_output: LLMStudioOutput | None = await run_word_genai_tools(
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
            tool_id="word",
            extracted_source_text=extracted_text,
            source_badge=f".DOCX Document · {filename}",
            word_count=len(extracted_text.split()),
            language=target_lang,
        )

    return build_starter_studio_response(
        tool_id="word",
        source_text=extracted_text,
        summary_style=summary_style,
        target_language=target_lang,
        custom_title=filename or "Word_Document_Analysis.docx",
        source_badge=f".DOCX Document · {filename}",
    )
