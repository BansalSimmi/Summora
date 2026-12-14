"""
INTEGRATION LAYER — TOOL 07: IMAGE TO TEXT SUMMARIZER (`backend/chains/image_chain.py`)
=======================================================================================
FastAPI Route: `POST /api/tools/image` -> calls `run_image_chain(...)`
Core Features File: `backend/core_features/image_features.py`
"""

from typing import Optional
from schemas import LLMStudioOutput, StudioResponse
from core_features.image_features import (
    extract_image_ocr_text,
    build_image_rag_context,
    run_image_genai_tools,
)
from chains.mock_helper import build_starter_studio_response


async def run_image_chain(
    file_bytes: Optional[bytes],
    filename: str,
    raw_text: str,
    summary_style: str = "short",
    translate_enabled: bool = False,
    target_language: str = "en",
) -> StudioResponse:
    target_lang = target_language if translate_enabled else "en"

    # ------------------------------------------------------------------
    # STEP 1: VISION LLM / OCR TEXT EXTRACTION
    # Edit in: `backend/core_features/image_features.py` -> `extract_image_ocr_text`
    # ------------------------------------------------------------------
    extracted_text = (
        extract_image_ocr_text(file_bytes, filename)
        or raw_text.strip()
        or f"# OCR Extracted Text from {filename}\n\n"
        "Human intelligence encompasses cognitive abilities, emotional understanding, social awareness, "
        "creativity, practical judgment, and self-reflection.\n\n"
        "Neural connections in the cerebral cortex reorganize continuously in response to experience "
        "and learning—a biological property known as neuroplasticity."
    )

    # ------------------------------------------------------------------
    # STEP 2: RAG PIPELINE OVER EXTRACTED OCR TEXT
    # Edit in: `backend/core_features/image_features.py` -> `build_image_rag_context`
    # ------------------------------------------------------------------
    rag_context = build_image_rag_context(extracted_text)

    # ------------------------------------------------------------------
    # STEP 3: LANGCHAIN & GEN AI TOOLS (Summary, Infographic, MindMap, Notes)
    # Edit in: `backend/core_features/image_features.py` -> `run_image_genai_tools`
    # ------------------------------------------------------------------
    llm_output: LLMStudioOutput | None = await run_image_genai_tools(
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
            tool_id="image",
            extracted_source_text=extracted_text,
            source_badge=f"Image OCR · {filename}",
            word_count=len(extracted_text.split()),
            language=target_lang,
        )

    return build_starter_studio_response(
        tool_id="image",
        source_text=extracted_text,
        summary_style=summary_style,
        target_language=target_lang,
        custom_title=filename or "Scanned_Image_OCR.png",
        source_badge=f"Image OCR · {filename}",
    )
