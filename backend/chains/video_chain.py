"""
INTEGRATION LAYER — TOOL 06: AI VIDEO SUMMARIZER (`backend/chains/video_chain.py`)
==================================================================================
FastAPI Route: `POST /api/tools/video` -> calls `run_video_chain(...)`
Core Features File: `backend/core_features/video_features.py`
"""

from typing import Optional
from schemas import LLMStudioOutput, StudioResponse
from core_features.video_features import (
    extract_video_transcript,
    build_video_rag_context,
    run_video_genai_tools,
)
from chains.mock_helper import build_starter_studio_response


async def run_video_chain(
    file_bytes: Optional[bytes],
    filename: str,
    raw_text: str,
    summary_style: str = "short",
    translate_enabled: bool = False,
    target_language: str = "en",
) -> StudioResponse:
    target_lang = target_language if translate_enabled else "en"

    # ------------------------------------------------------------------
    # STEP 1: VIDEO SPEECH-TO-TEXT / MULTIMODAL EXTRACTOR
    # Edit in: `backend/core_features/video_features.py` -> `extract_video_transcript`
    # ------------------------------------------------------------------
    extracted_text = (
        extract_video_transcript(file_bytes, filename)
        or raw_text.strip()
        or f"# Video Transcript: {filename}\n\n"
        "[00:00 – 04:00] Introduction to human intelligence as an adaptive, multidimensional capacity.\n\n"
        "[04:00 – 12:30] Role of the cerebral cortex, working memory, and executive reasoning.\n\n"
        "[12:30 – 20:00] Lifelong neuroplasticity and collaborative problem-solving in modern society."
    )

    # ------------------------------------------------------------------
    # STEP 2: RAG PIPELINE OVER VIDEO TRANSCRIPT
    # Edit in: `backend/core_features/video_features.py` -> `build_video_rag_context`
    # ------------------------------------------------------------------
    rag_context = build_video_rag_context(extracted_text)

    # ------------------------------------------------------------------
    # STEP 3: LANGCHAIN & GEN AI TOOLS (Summary, Infographic, MindMap, Notes)
    # Edit in: `backend/core_features/video_features.py` -> `run_video_genai_tools`
    # ------------------------------------------------------------------
    llm_output: LLMStudioOutput | None = await run_video_genai_tools(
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
            tool_id="video",
            extracted_source_text=extracted_text,
            source_badge=f"Video File · {filename}",
            word_count=len(extracted_text.split()),
            language=target_lang,
        )

    return build_starter_studio_response(
        tool_id="video",
        source_text=extracted_text,
        summary_style=summary_style,
        target_language=target_lang,
        custom_title=filename or "Uploaded_Video.mp4",
        source_badge=f"Video File · {filename}",
    )
