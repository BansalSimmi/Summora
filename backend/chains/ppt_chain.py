"""
INTEGRATION LAYER — TOOL 05: AI PPT SUMMARIZER (`backend/chains/ppt_chain.py`)
==============================================================================
FastAPI Route: `POST /api/tools/ppt` -> calls `run_ppt_chain(...)`
Core Features File: `backend/core_features/ppt_features.py`
"""

from typing import Optional
from schemas import LLMStudioOutput, StudioResponse
from core_features.ppt_features import (
    extract_ppt_slides,
    build_ppt_rag_context,
    run_ppt_genai_tools,
)
from chains.mock_helper import build_starter_studio_response


async def run_ppt_chain(
    file_bytes: Optional[bytes],
    filename: str,
    raw_text: str,
    summary_style: str = "short",
    translate_enabled: bool = False,
    target_language: str = "en",
) -> StudioResponse:
    target_lang = target_language if translate_enabled else "en"

    # ------------------------------------------------------------------
    # STEP 1: POWERPOINT (.PPTX) SLIDE & SPEAKER NOTES LOADER
    # Edit in: `backend/core_features/ppt_features.py` -> `extract_ppt_slides`
    # ------------------------------------------------------------------
    extracted_text = (
        extract_ppt_slides(file_bytes, filename)
        or raw_text.strip()
        or f"# Slide Deck Outline: {filename}\n\n"
        "[Slide 01] Title: Human Intelligence & Cognitive Architecture\n\n"
        "[Slide 02] Multidimensional Capabilities: Reasoning, emotional intelligence, social cooperation, and creativity.\n\n"
        "[Slide 03] Neuroplasticity: Synaptic pathways strengthen and adapt continuously through education and experience."
    )

    # ------------------------------------------------------------------
    # STEP 2: RAG PIPELINE OVER SLIDES
    # Edit in: `backend/core_features/ppt_features.py` -> `build_ppt_rag_context`
    # ------------------------------------------------------------------
    rag_context = build_ppt_rag_context(extracted_text)

    # ------------------------------------------------------------------
    # STEP 3: LANGCHAIN & GEN AI TOOLS (Summary, Infographic, MindMap, Notes)
    # Edit in: `backend/core_features/ppt_features.py` -> `run_ppt_genai_tools`
    # ------------------------------------------------------------------
    llm_output: LLMStudioOutput | None = await run_ppt_genai_tools(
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
            tool_id="ppt",
            extracted_source_text=extracted_text,
            source_badge=f"PowerPoint Deck · {filename}",
            word_count=len(extracted_text.split()),
            language=target_lang,
        )

    return build_starter_studio_response(
        tool_id="ppt",
        source_text=extracted_text,
        summary_style=summary_style,
        target_language=target_lang,
        custom_title=filename or "Keynote_Presentation.pptx",
        source_badge=f"PowerPoint Deck · {filename}",
    )
