"""
INTEGRATION LAYER — TOOL 08: AI AUDIO SUMMARIZER (`backend/chains/audio_chain.py`)
==================================================================================
FastAPI Route: `POST /api/tools/audio` -> calls `run_audio_chain(...)`
Core Features File: `backend/core_features/audio_features.py`
"""

from typing import Optional
from schemas import LLMStudioOutput, StudioResponse
from core_features.audio_features import (
    transcribe_audio_file,
    build_audio_rag_context,
    run_audio_genai_tools,
)
from chains.mock_helper import build_starter_studio_response


async def run_audio_chain(
    file_bytes: Optional[bytes],
    filename: str,
    raw_text: str,
    summary_style: str = "short",
    translate_enabled: bool = False,
    target_language: str = "en",
) -> StudioResponse:
    target_lang = target_language if translate_enabled else "en"

    # ------------------------------------------------------------------
    # STEP 1: SPEECH-TO-TEXT AUDIO TRANSCRIPTION (Whisper / Gemini Audio)
    # Edit in: `backend/core_features/audio_features.py` -> `transcribe_audio_file`
    # ------------------------------------------------------------------
    extracted_text = (
        transcribe_audio_file(file_bytes, filename)
        or raw_text.strip()
        or f"# Audio Recording Transcript: {filename}\n\n"
        "[Speaker 1 · 00:00] Today we're exploring how human intelligence evolved beyond simple survival instincts.\n\n"
        "[Speaker 2 · 06:15] The cerebral cortex and billions of synaptic connections enable abstract planning, "
        "language, and lifelong neuroplasticity."
    )

    # ------------------------------------------------------------------
    # STEP 2: RAG PIPELINE OVER AUDIO TRANSCRIPT
    # Edit in: `backend/core_features/audio_features.py` -> `build_audio_rag_context`
    # ------------------------------------------------------------------
    rag_context = build_audio_rag_context(extracted_text)

    # ------------------------------------------------------------------
    # STEP 3: LANGCHAIN & GEN AI TOOLS (Summary, Infographic, MindMap, Notes)
    # Edit in: `backend/core_features/audio_features.py` -> `run_audio_genai_tools`
    # ------------------------------------------------------------------
    llm_output: LLMStudioOutput | None = await run_audio_genai_tools(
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
            tool_id="audio",
            extracted_source_text=extracted_text,
            source_badge=f"Audio Transcript · {filename}",
            word_count=len(extracted_text.split()),
            language=target_lang,
        )

    return build_starter_studio_response(
        tool_id="audio",
        source_text=extracted_text,
        summary_style=summary_style,
        target_language=target_lang,
        custom_title=filename or "Audio_Recording.mp3",
        source_badge=f"Audio Transcript · {filename}",
    )
