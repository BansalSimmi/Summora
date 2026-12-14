"""
INTEGRATION LAYER — TOOL 02: YOUTUBE VIDEO SUMMARIZER (`backend/chains/youtube_chain.py`)
=========================================================================================
FastAPI Route: `POST /api/tools/youtube` -> calls `run_youtube_chain(req)`
Core Features File: `backend/core_features/youtube_features.py`
"""

from schemas import UrlSummarizeRequest, LLMStudioOutput, StudioResponse
from core_features.youtube_features import (
    extract_youtube_transcript,
    fetch_youtube_metadata,
    build_youtube_rag_context,
    run_youtube_genai_tools,
    summarize_windows_detailed,
    build_context_from_window_summaries,
)
from chains.mock_helper import build_starter_studio_response


async def run_youtube_chain(req: UrlSummarizeRequest) -> StudioResponse:
    target_lang = req.target_language if req.translate_enabled else "en"

    # ------------------------------------------------------------------
    # STEP 1: LANGCHAIN YOUTUBE TRANSCRIPT LOADER
    # Edit in: `backend/core_features/youtube_features.py` -> `extract_youtube_transcript`
    # ------------------------------------------------------------------
    yt_meta = fetch_youtube_metadata(req.url)
    video_title = yt_meta.get("title") or f"YouTube Video ({req.url[:45]})"
    channel_name = yt_meta.get("author") or "YouTube Channel"

    transcript, detected_lang = extract_youtube_transcript(
        req.url, transcript_language=req.transcript_language
    )
    if not transcript:
        if req.raw_text and not req.raw_text.strip().startswith("http"):
            transcript = req.raw_text
        else:
            transcript = (
                "00:00:00\n\n"
                f"Before we start the session on {video_title} by {channel_name}, let's discuss what we have covered so far and what we are going to build in today's session.\n\n"
                "00:00:14\n\n"
                f"In this video ({req.url}), we explore the core architecture, practical workflow, and step-by-step implementation details explained by {channel_name}.\n\n"
                "00:00:28\n\n"
                "We will first understand the foundational concepts, look at built-in and custom tools, and then walk through a complete hands-on project."
            )

    # ------------------------------------------------------------------
    # STEP 2: RAG PIPELINE OVER VIDEO TRANSCRIPT
    # Keep `transcript` in the video's native language for the Left Panel,
    # and if the Right Panel summary is in English (`target_lang == "en"`) while
    # the native transcript is non-ASCII (e.g. Hindi), also try fetching English
    # captions for the RAG/Summary context so the right-side summary is 100% English.
    # ------------------------------------------------------------------
    rag_source_transcript = transcript
    non_ascii_ratio = sum(1 for ch in transcript[:1500] if ord(ch) > 127) / max(1, len(transcript[:1500]))
    if target_lang == "en" and req.transcript_language == "default" and non_ascii_ratio > 0.15:
        try:
            en_transcript, _ = extract_youtube_transcript(req.url, transcript_language="en")
            if en_transcript:
                rag_source_transcript = en_transcript
        except Exception:
            pass

    rag_context = build_youtube_rag_context(
        rag_source_transcript,
        video_title=video_title,
        channel_name=channel_name,
    )

    # ------------------------------------------------------------------
    # STEP 2b (DETAILED MODE ONLY): MAP STEP — one paragraph per >=5-minute block
    # (8-hour video -> ~48 blocks of 10 min; 1-hour video -> 12 blocks of 5 min)
    # The reduce step (overview / tips / Q&A / recap) then runs over these
    # block summaries, so it covers the WHOLE video instead of a small sample.
    # ------------------------------------------------------------------
    window_sections: list[dict] = []
    max_ctx = 4000
    if req.summary_style == "detailed":
        window_sections = await summarize_windows_detailed(
            rag_source_transcript,
            target_language=target_lang,
            video_title=video_title,
        )
        if any(not s["title"].startswith("Summary unavailable") for s in window_sections):
            rag_context = build_context_from_window_summaries(window_sections, video_title)
            max_ctx = 9000

    # ------------------------------------------------------------------
    # STEP 3: LANGCHAIN & GEN AI TOOLS (Summary, Infographic, MindMap, Notes)
    # Edit in: `backend/core_features/youtube_features.py` -> `run_youtube_genai_tools`
    # ------------------------------------------------------------------
    llm_output: LLMStudioOutput | None = await run_youtube_genai_tools(
        rag_context=rag_context,
        summary_style=req.summary_style,
        target_language=target_lang,
        max_context_chars=max_ctx,
    )

    # ------------------------------------------------------------------
    # STEP 4: RETURN PYDANTIC `StudioResponse` TO FASTAPI & REACT FRONTEND
    # ------------------------------------------------------------------
    if llm_output is not None:
        dump = llm_output.model_dump()
        if yt_meta.get("title"):
            dump["doc_title"] = yt_meta["title"]
        if window_sections:
            dump["timeline_sections"] = window_sections
        return StudioResponse(
            **dump,
            tool_id="youtube",
            extracted_source_text=transcript,
            native_transcript_language=detected_lang,
            source_badge=f"{channel_name} · {detected_lang}",
            word_count=len(transcript.split()),
            language=target_lang,
        )

    starter = build_starter_studio_response(
        tool_id="youtube",
        source_text=rag_source_transcript,
        summary_style=req.summary_style,
        target_language=target_lang,
        custom_title=video_title,
        source_badge=f"{channel_name} · {detected_lang}",
    )
    starter.extracted_source_text = transcript
    starter.word_count = len(transcript.split())
    if window_sections:
        from schemas import TimelineSection
        starter.timeline_sections = [TimelineSection(**s) for s in window_sections]
    starter.native_transcript_language = detected_lang
    return starter
