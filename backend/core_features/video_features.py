import os
from typing import Optional
from dotenv import load_dotenv

from schemas import LLMStudioOutput
from core_features.base_rag import (
    build_chroma_rag_context,
    run_studio_structured_chain,
)

load_dotenv()


# --------------------------------------------------
# [SECTION 1] VIDEO AUDIO/SPEECH-TO-TEXT EXTRACTION (Groq Whisper)
# --------------------------------------------------

def extract_video_transcript(file_bytes: Optional[bytes], filename: str) -> str:
    if not file_bytes or not os.getenv("GROQ_API_KEY"):
        return ""

    try:
        from groq import Groq

        client = Groq(api_key=os.getenv("GROQ_API_KEY"))
        transcription = client.audio.transcriptions.create(
            file=(filename, file_bytes),
            model="whisper-large-v3-turbo",
            response_format="text",
        )
        return f"# Video Transcript: {filename}\n\n{transcription}"
    except Exception:
        return ""


# --------------------------------------------------
# [SECTION 2] RAG PIPELINE FOR VIDEO SCENES & TIMESTAMPS
# --------------------------------------------------

def build_video_rag_context(transcript_text: str) -> str:
    return build_chroma_rag_context(
        text=transcript_text,
        collection_name="summora_video_tool",
        query="Key video moments, timeline chapters, spoken conclusions, and action items",
        chunk_size=650,
        chunk_overlap=80,
        k=4,
    )


# --------------------------------------------------
# [SECTION 3] GEN AI TOOLS (TIMELINE SUMMARY, INFOGRAPHIC, MINDMAP, NOTES)
# --------------------------------------------------

async def run_video_genai_tools(
    rag_context: str,
    summary_style: str = "short",
    target_language: str = "en",
) -> Optional[LLMStudioOutput]:
    return run_studio_structured_chain(
        rag_context=rag_context,
        tool_name="AI Video Summarizer",
        summary_style=summary_style,
        target_language=target_language,
    )
