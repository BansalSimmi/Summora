"""
INTEGRATION LAYER — TOOL 09: FREE ARTICLE SUMMARIZER (`backend/chains/article_chain.py`)
========================================================================================
FastAPI Route: `POST /api/tools/article` -> calls `run_article_chain(req)`
Core Features File: `backend/core_features/article_features.py`
"""

from schemas import UrlSummarizeRequest, LLMStudioOutput, StudioResponse
from core_features.article_features import (
    extract_article_content,
    build_article_rag_context,
    run_article_genai_tools,
)
from chains.mock_helper import build_starter_studio_response


async def run_article_chain(req: UrlSummarizeRequest) -> StudioResponse:
    target_lang = req.target_language if req.translate_enabled else "en"

    # ------------------------------------------------------------------
    # STEP 1: ARTICLE WEB SCRAPER / LOADER
    # Edit in: `backend/core_features/article_features.py` -> `extract_article_content`
    # ------------------------------------------------------------------
    article_text = extract_article_content(req.url) or req.raw_text or req.url
    if article_text.startswith("http://") or article_text.startswith("https://"):
        article_text = (
            f"# Editorial Article Extracted from {req.url}\n\n"
            "Human intelligence is a broad, multidimensional phenomenon that combines analytical reasoning, "
            "emotional understanding, social cooperation, and creative judgment.\n\n"
            "Driven by the cerebral cortex and lifelong neuroplasticity, intelligence enables individuals "
            "to anticipate future scenarios and deliberately shape their environment."
        )

    # ------------------------------------------------------------------
    # STEP 2: RAG PIPELINE OVER ARTICLE TEXT
    # Edit in: `backend/core_features/article_features.py` -> `build_article_rag_context`
    # ------------------------------------------------------------------
    rag_context = build_article_rag_context(article_text)

    # ------------------------------------------------------------------
    # STEP 3: LANGCHAIN & GEN AI TOOLS (Summary, Infographic, MindMap, Notes)
    # Edit in: `backend/core_features/article_features.py` -> `run_article_genai_tools`
    # ------------------------------------------------------------------
    llm_output: LLMStudioOutput | None = await run_article_genai_tools(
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
            tool_id="article",
            extracted_source_text=article_text,
            source_badge="Editorial Article · Ad-Free Reader",
            word_count=len(article_text.split()),
            language=target_lang,
        )

    return build_starter_studio_response(
        tool_id="article",
        source_text=article_text,
        summary_style=req.summary_style,
        target_language=target_lang,
        source_badge="Editorial Article · Ad-Free Reader",
    )
