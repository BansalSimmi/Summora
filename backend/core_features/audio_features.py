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
# [SECTION 1] SPEECH-TO-TEXT AUDIO TRANSCRIPTION (Groq Whisper)
# --------------------------------------------------

def transcribe_audio_file(file_bytes: Optional[bytes], filename: str) -> str:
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
        return f"# Audio Transcript: {filename}\n\n{transcription}"
    except Exception:
        return ""


# --------------------------------------------------
# [SECTION 2] RAG PIPELINE OVER AUDIO TRANSCRIPT
# --------------------------------------------------

def build_audio_rag_context(transcript_text: str) -> str:
    return build_chroma_rag_context(
        text=transcript_text,
        collection_name="summora_audio_tool",
        query="Spoken themes, meeting action items, key timestamps, and conclusions",
        chunk_size=650,
        chunk_overlap=80,
        k=4,
    )


# --------------------------------------------------
# [SECTION 3] GEN AI TOOLS (SUMMARY, INFOGRAPHIC, MINDMAP, NOTES)
# --------------------------------------------------

async def run_audio_genai_tools(
    rag_context: str,
    summary_style: str = "short",
    target_language: str = "en",
) -> Optional[LLMStudioOutput]:
    return run_studio_structured_chain(
        rag_context=rag_context,
        tool_name="AI Audio Summarizer",
        summary_style=summary_style,
        target_language=target_language,
    )
