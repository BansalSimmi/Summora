import os
import urllib.request
from typing import Optional
from dotenv import load_dotenv

from bs4 import BeautifulSoup
try:
    from langchain_text_splitters import Language, RecursiveCharacterTextSplitter
    _HAS_SPLITTER = True
except ImportError:
    _HAS_SPLITTER = False

from schemas import LLMStudioOutput
from core_features.base_rag import (
    build_chroma_rag_context,
    run_studio_structured_chain,
    split_text_into_chunks,
)

load_dotenv()


# --------------------------------------------------
# [SECTION 1] EDITORIAL ARTICLE SCRAPER / LOADER
# --------------------------------------------------

def extract_article_content(url_or_text: str) -> str:
    cleaned = url_or_text.strip()
    if not (cleaned.startswith("http://") or cleaned.startswith("https://")):
        return cleaned

    try:
        req = urllib.request.Request(
            cleaned,
            headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"},
        )
        with urllib.request.urlopen(req, timeout=8) as resp:
            html_bytes = resp.read()

        soup = BeautifulSoup(html_bytes, "html.parser")
        for tag in soup(["script", "style", "nav", "footer", "aside", "noscript"]):
            tag.decompose()

        title = soup.title.string.strip() if soup.title and soup.title.string else cleaned
        paragraphs = [p.get_text(" ", strip=True) for p in soup.find_all(["h1", "h2", "h3", "p"]) if len(p.get_text(strip=True)) > 30]
        if paragraphs:
            return f"# {title}\n\n" + "\n\n".join(paragraphs[:40])
    except Exception:
        pass

    return ""


# --------------------------------------------------
# [SECTION 2] RAG PIPELINE FOR LONG-FORM ARTICLES
#    (Adapted from RAG/2.text_splitters_chunking/document_structure_based/markdown_splitting_M1.py)
# --------------------------------------------------

def build_article_rag_context(article_text: str) -> str:
    if _HAS_SPLITTER:
        splitter = RecursiveCharacterTextSplitter.from_language(
            language=Language.MARKDOWN,
            chunk_size=700,
            chunk_overlap=80,
        )
        chunks = splitter.split_text(article_text)
    else:
        chunks = split_text_into_chunks(article_text, chunk_size=700, chunk_overlap=80)
    merged = "\n\n".join(chunks) if chunks else article_text

    return build_chroma_rag_context(
        text=merged,
        collection_name="summora_article_tool",
        query="Core article thesis, author arguments, supporting quotes, and takeaways",
        chunk_size=700,
        chunk_overlap=80,
        k=4,
    )


# --------------------------------------------------
# [SECTION 3] GEN AI TOOLS (SUMMARY, INFOGRAPHIC, MINDMAP, NOTES)
# --------------------------------------------------

async def run_article_genai_tools(
    rag_context: str,
    summary_style: str = "short",
    target_language: str = "en",
) -> Optional[LLMStudioOutput]:
    return run_studio_structured_chain(
        rag_context=rag_context,
        tool_name="Free Article Summarizer",
        summary_style=summary_style,
        target_language=target_language,
    )
