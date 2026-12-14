"""
INTEGRATION LAYER — TOOL 01: AI TEXT SUMMARIZER (`backend/chains/text_chain.py`)
================================================================================
FastAPI Route: `POST /api/tools/text` -> calls `run_text_chain(req)`
Core Features File: `backend/core_features/text_features.py`
"""

from schemas import TextSummarizeRequest, LLMStudioOutput, StudioResponse
from core_features.text_features import build_text_rag_context, run_text_genai_tools
from chains.mock_helper import build_starter_studio_response


async def run_text_chain(req: TextSummarizeRequest) -> StudioResponse:
    target_lang = req.target_language if req.translate_enabled else "en"

    # ------------------------------------------------------------------
    # STEP 1: RAG PIPELINE (Chunking + Embeddings + Vector Retrieval)
    # Edit in: `backend/core_features/text_features.py` -> `build_text_rag_context`
    # ------------------------------------------------------------------
    rag_context = build_text_rag_context(req.text)

    # ------------------------------------------------------------------
    # STEP 2: LANGCHAIN & GEN AI TOOLS (Summary, Infographic, MindMap, Notes)
    # Edit in: `backend/core_features/text_features.py` -> `run_text_genai_tools`
    # ------------------------------------------------------------------
    llm_output: LLMStudioOutput | None = await run_text_genai_tools(
        rag_context=rag_context,
        summary_style=req.summary_style,
        target_language=target_lang,
    )

    # ------------------------------------------------------------------
    # STEP 3: RETURN PYDANTIC `StudioResponse` TO FASTAPI & REACT FRONTEND
    # ------------------------------------------------------------------
    if llm_output is not None:
        return StudioResponse(
            **llm_output.model_dump(),
            tool_id="text",
            extracted_source_text=req.text,
            source_badge=f"Plain Text · {len(req.text.split())} words",
            word_count=len(req.text.split()),
            language=target_lang,
        )

    # Starter fallback until `run_text_genai_tools` returns your LangChain output
    return build_starter_studio_response(
        tool_id="text",
        source_text=req.text,
        summary_style=req.summary_style,
        target_language=target_lang,
        source_badge=f"Plain Text · {len(req.text.split())} words",
    )
