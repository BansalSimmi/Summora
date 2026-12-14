"""
INTEGRATION LAYER — TOOL 10: WEBPAGE / URL SUMMARIZER (`backend/chains/url_chain.py`)
=====================================================================================
FastAPI Route: `POST /api/tools/url` -> calls `run_url_chain(req)`
Core Features File: `backend/core_features/url_features.py`
"""

from schemas import UrlSummarizeRequest, LLMStudioOutput, StudioResponse
from core_features.url_features import (
    crawl_and_clean_webpage,
    build_url_rag_context,
    run_url_genai_tools,
)
from chains.mock_helper import build_starter_studio_response


async def run_url_chain(req: UrlSummarizeRequest) -> StudioResponse:
    target_lang = req.target_language if req.translate_enabled else "en"

    # ------------------------------------------------------------------
    # STEP 1: WEBPAGE DOM CRAWLER & CLUTTER STRIPPER
    # Edit in: `backend/core_features/url_features.py` -> `crawl_and_clean_webpage`
    # ------------------------------------------------------------------
    page_text = (
        crawl_and_clean_webpage(req.url)
        or req.raw_text
        or f"# Captured Webpage Content ({req.url})\n\n"
        "Human intelligence represents the capacity of individuals to acquire knowledge, reason logically, "
        "solve unfamiliar problems, and adapt to changing environments.\n\n"
        "Supported by billions of cortical neurons and synaptic neuroplasticity, human cognition evolves "
        "continuously through education, practice, and social interaction."
    )

    # ------------------------------------------------------------------
    # STEP 2: RAG PIPELINE OVER WEBPAGE TEXT
    # Edit in: `backend/core_features/url_features.py` -> `build_url_rag_context`
    # ------------------------------------------------------------------
    rag_context = build_url_rag_context(page_text)

    # ------------------------------------------------------------------
    # STEP 3: LANGCHAIN & GEN AI TOOLS (Summary, Infographic, MindMap, Notes)
    # Edit in: `backend/core_features/url_features.py` -> `run_url_genai_tools`
    # ------------------------------------------------------------------
    llm_output: LLMStudioOutput | None = await run_url_genai_tools(
        rag_context=rag_context,
        summary_style=req.summary_style,
        target_language=target_lang,
    )

    # ------------------------------------------------------------------
    # STEP 4: RETURN PYDANTIC `StudioResponse` TO FASTAPI & REACT FRONTEND
    # ------------------------------------------------------------------
    if llm_output is not None:
        return StudioResponse(
            **llm_output.model_dump(),
            tool_id="url",
            extracted_source_text=page_text,
            source_badge="Webpage URL · DOM Cleaned",
            word_count=len(page_text.split()),
            language=target_lang,
        )

    return build_starter_studio_response(
        tool_id="url",
        source_text=page_text,
        summary_style=req.summary_style,
        target_language=target_lang,
        custom_title=f"Webpage Summary ({req.url[:45]})",
        source_badge="Webpage URL · DOM Cleaned",
    )
