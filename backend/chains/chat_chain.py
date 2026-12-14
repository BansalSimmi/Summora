"""
INTEGRATION LAYER — AI CHAT TAB (`backend/chains/chat_chain.py`)
================================================================
FastAPI Route: `POST /api/tools/chat` -> calls `run_chat_chain(req)`
Core Features File: `backend/core_features/chat_rag_features.py`
"""

from schemas import ChatRequest, ChatResponse
import logging
import re
from core_features.chat_rag_features import (
    retrieve_relevant_chunks,
    run_conversational_rag_qa,
)

logger = logging.getLogger(__name__)


def _source_grounded_fallback(context: str, question: str, doc_title: str) -> str:
    """Return relevant source excerpts instead of fabricated canned answers."""
    if not context.strip():
        return f"I couldn't find usable transcript text for **{doc_title}**. Please reload the video transcript and ask again."

    sentences = [
        re.sub(r"\s+", " ", part).strip(" -\t")
        for part in re.split(r"(?<=[.!?])\s+|\n+", context)
        if len(part.strip()) > 35
    ]
    words = {
        token.lower()
        for token in re.findall(r"[A-Za-z0-9_]{3,}", question)
    }
    stop_words = {"what", "which", "when", "where", "who", "whom", "does", "this", "that", "from", "with", "about", "into", "have", "has", "the", "and", "for", "are", "was", "how", "can", "could", "tell", "explain"}
    keywords = words - stop_words
    ranked = sorted(
        enumerate(sentences),
        key=lambda pair: sum(
            1 for token in re.findall(r"[A-Za-z0-9_]{3,}", pair[1].lower())
            if token in keywords
        ),
        reverse=True,
    )
    excerpts = [sentence for _, sentence in ranked[:3]]
    excerpts = [sentence[:500] for sentence in excerpts]
    excerpt_text = "\n\n".join(f"> {sentence}" for sentence in excerpts)

    return (
        "I couldn't generate an AI answer right now, so I won't guess. "
        f"These passages from **{doc_title}** are the closest matches to your question:\n\n"
        f"{excerpt_text}\n\n"
        "Check the backend model configuration or logs to restore generated answers."
    )


async def run_chat_chain(req: ChatRequest) -> ChatResponse:
    # ------------------------------------------------------------------
    # STEP 1: RAG RETRIEVAL OVER LEFT-PANEL SOURCE TEXT
    # Edit in: `backend/core_features/chat_rag_features.py` -> `retrieve_relevant_chunks`
    # ------------------------------------------------------------------
    retrieved_context = retrieve_relevant_chunks(req.source_text, req.question)

    # ------------------------------------------------------------------
    # STEP 2: CONVERSATIONAL LANGCHAIN QA GENERATION
    # Edit in: `backend/core_features/chat_rag_features.py` -> `run_conversational_rag_qa`
    # ------------------------------------------------------------------
    llm_answer = await run_conversational_rag_qa(
        doc_title=req.doc_title,
        retrieved_context=retrieved_context,
        question=req.question,
        history=req.history,
    )
    if llm_answer:
        return ChatResponse(answer=llm_answer)

    logger.warning(
        "Returning source excerpts because chat generation returned no answer (title=%r, source_words=%d)",
        req.doc_title,
        len(req.source_text.split()),
    )
    return ChatResponse(
        answer=_source_grounded_fallback(retrieved_context, req.question, req.doc_title)
    )
