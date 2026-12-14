import io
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
# [SECTION 1] POWERPOINT (.PPTX) SLIDE & SPEAKER NOTES LOADER
# --------------------------------------------------

def extract_ppt_slides(file_bytes: Optional[bytes], filename: str) -> str:
    if not file_bytes:
        return ""

    try:
        from pptx import Presentation

        prs = Presentation(io.BytesIO(file_bytes))
        slides_output = [f"# {filename} ({len(prs.slides)} Slides)"]

        for idx, slide in enumerate(prs.slides, start=1):
            slide_lines = []
            for shape in slide.shapes:
                if hasattr(shape, "text") and shape.text.strip():
                    slide_lines.append(shape.text.strip())
            if slide.has_notes_slide and slide.notes_slide.notes_text_frame:
                notes_txt = slide.notes_slide.notes_text_frame.text.strip()
                if notes_txt:
                    slide_lines.append(f"Speaker Notes: {notes_txt}")
            if slide_lines:
                slides_output.append(f"[Slide {idx:02d}]\n" + "\n".join(slide_lines))

        return "\n\n".join(slides_output)
    except Exception:
        return ""


# --------------------------------------------------
# [SECTION 2] RAG PIPELINE OVER SLIDE DECK
# --------------------------------------------------

def build_ppt_rag_context(slide_text: str) -> str:
    return build_chroma_rag_context(
        text=slide_text,
        collection_name="summora_ppt_tool",
        query="Key slide takeaways, executive summary, metrics, and presentation flow",
        chunk_size=600,
        chunk_overlap=60,
        k=4,
    )


# --------------------------------------------------
# [SECTION 3] GEN AI TOOLS (SLIDE SUMMARY, INFOGRAPHIC, MINDMAP, NOTES)
# --------------------------------------------------

async def run_ppt_genai_tools(
    rag_context: str,
    summary_style: str = "short",
    target_language: str = "en",
) -> Optional[LLMStudioOutput]:
    return run_studio_structured_chain(
        rag_context=rag_context,
        tool_name="AI PPT Summarizer",
        summary_style=summary_style,
        target_language=target_language,
    )
