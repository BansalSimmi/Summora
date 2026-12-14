import os
import urllib.request
from typing import Optional
from dotenv import load_dotenv

from bs4 import BeautifulSoup
try:
    from langchain_text_splitters import (
        HTMLHeaderTextSplitter,
        RecursiveCharacterTextSplitter,
        Language,
    )
    _HAS_HTML_SPLITTER = True
except ImportError:
    _HAS_HTML_SPLITTER = False

from schemas import LLMStudioOutput
from core_features.base_rag import (
    build_chroma_rag_context,
    run_studio_structured_chain,
    split_text_into_chunks,
)

load_dotenv()


# --------------------------------------------------
# [SECTION 1] WEBPAGE DOM CRAWLER & HTML HEADER SPLITTER
#    (Adapted from RAG/2.text_splitters_chunking/document_structure_based/html_splitting_M1.py & M2.py)
# --------------------------------------------------

def crawl_and_clean_webpage(url: str) -> str:
    cleaned = url.strip()
    if not (cleaned.startswith("http://") or cleaned.startswith("https://")):
        return cleaned

    try:
        req = urllib.request.Request(
            cleaned,
            headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"},
        )
        with urllib.request.urlopen(req, timeout=8) as resp:
            html_text = resp.read().decode("utf-8", errors="ignore")

        if _HAS_HTML_SPLITTER:
            headers_to_split_on = [
                ("h1", "Header 1"),
                ("h2", "Header 2"),
                ("h3", "Header 3"),
            ]
            html_splitter = HTMLHeaderTextSplitter(headers_to_split_on=headers_to_split_on)
            html_chunks = html_splitter.split_text(html_text)

            if html_chunks:
                extracted = "\n\n".join(
                    chunk.page_content.strip()
                    for chunk in html_chunks
                    if len(chunk.page_content.strip()) > 30
                )
                if extracted:
                    return extracted[:12000]

            # Fallback: Language.HTML splitter
            splitter = RecursiveCharacterTextSplitter.from_language(
                language=Language.HTML,
                chunk_size=600,
                chunk_overlap=50,
            )
            soup = BeautifulSoup(html_text, "html.parser")
            for tag in soup(["script", "style", "nav", "footer"]):
                tag.decompose()
            chunks = splitter.split_text(soup.get_text("\n", strip=True))
            return "\n\n".join(chunks[:20])
        else:
            soup = BeautifulSoup(html_text, "html.parser")
            for tag in soup(["script", "style", "nav", "footer"]):
                tag.decompose()
            chunks = split_text_into_chunks(soup.get_text("\n", strip=True), chunk_size=600, chunk_overlap=50)
            return "\n\n".join(chunks[:20])
    except Exception:
        return ""


# --------------------------------------------------
# [SECTION 2] RAG PIPELINE OVER WEBPAGE CONTENT
# --------------------------------------------------

def build_url_rag_context(cleaned_page_text: str) -> str:
    return build_chroma_rag_context(
        text=cleaned_page_text,
        collection_name="summora_url_tool",
        query="Cleaned webpage facts, key documentation points, and main conclusions",
        chunk_size=650,
        chunk_overlap=80,
        k=4,
    )


# --------------------------------------------------
# [SECTION 3] GEN AI TOOLS (SUMMARY, INFOGRAPHIC, MINDMAP, NOTES)
# --------------------------------------------------

async def run_url_genai_tools(
    rag_context: str,
    summary_style: str = "short",
    target_language: str = "en",
) -> Optional[LLMStudioOutput]:
    return run_studio_structured_chain(
        rag_context=rag_context,
        tool_name="Webpage / URL Summarizer",
        summary_style=summary_style,
        target_language=target_language,
    )
