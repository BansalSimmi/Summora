import base64
import os
from typing import Optional
from dotenv import load_dotenv

from langchain_core.messages import HumanMessage
from schemas import LLMStudioOutput
from core_features.base_rag import (
    get_chat_model,
    build_chroma_rag_context,
    run_studio_structured_chain,
)

load_dotenv()


# --------------------------------------------------
# [SECTION 1] MULTIMODAL VISION / OCR TEXT EXTRACTION
# --------------------------------------------------

def extract_image_ocr_text(file_bytes: Optional[bytes], filename: str) -> str:
    if not file_bytes:
        return ""

    if os.getenv("GROQ_API_KEY"):
        try:
            from langchain_groq import ChatGroq

            vision_model = ChatGroq(
                model_name="meta-llama/llama-4-scout-17b-16e-instruct",
                temperature=0.2,
                groq_api_key=os.getenv("GROQ_API_KEY"),
            )
            b64_img = base64.b64encode(file_bytes).decode("utf-8")
            msg = HumanMessage(
                content=[
                    {"type": "text", "text": "Extract all visible text, headings, and bullet points from this image accurately."},
                    {"type": "image_url", "image_url": {"url": f"data:image/png;base64,{b64_img}"}},
                ]
            )
            res = vision_model.invoke([msg])
            if res and res.content:
                return f"# OCR Extracted from {filename}\n\n{res.content}"
        except Exception:
            pass

    return ""


# --------------------------------------------------
# [SECTION 2] RAG PIPELINE OVER EXTRACTED OCR TEXT
# --------------------------------------------------

def build_image_rag_context(ocr_text: str) -> str:
    return build_chroma_rag_context(
        text=ocr_text,
        collection_name="summora_image_tool",
        query="Extracted OCR text, key visual takeaways, and structured summary",
        chunk_size=600,
        chunk_overlap=60,
        k=4,
    )


# --------------------------------------------------
# [SECTION 3] GEN AI TOOLS (SUMMARY, INFOGRAPHIC, MINDMAP, NOTES)
# --------------------------------------------------

async def run_image_genai_tools(
    rag_context: str,
    summary_style: str = "short",
    target_language: str = "en",
) -> Optional[LLMStudioOutput]:
    return run_studio_structured_chain(
        rag_context=rag_context,
        tool_name="Image to Text Summarizer",
        summary_style=summary_style,
        target_language=target_language,
    )
