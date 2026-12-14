import sys
import types
import uuid
from typing import Optional

# Windows Application Control / Smart App Control DLL workaround for `uuid_utils` C-extension:
# If Windows blocks `_uuid_utils.pyd` inside a virtualenv, fall back to Python's built-in `uuid`.
try:
    import uuid_utils  # noqa: F401
except ImportError:
    _compat = types.ModuleType("uuid_utils.compat")
    _compat.uuid7 = lambda *a, **kw: uuid.uuid4()
    _compat.uuid4 = uuid.uuid4
    _root = types.ModuleType("uuid_utils")
    _root.compat = _compat
    _root.uuid7 = _compat.uuid7
    _root.uuid4 = uuid.uuid4
    sys.modules["uuid_utils"] = _root
    sys.modules["uuid_utils.compat"] = _compat

from fastapi import FastAPI, File, Form, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from schemas import (
    TextSummarizeRequest,
    UrlSummarizeRequest,
    ChatRequest,
    ChatResponse,
    StudioResponse,
)
from chains.text_chain import run_text_chain
from chains.youtube_chain import run_youtube_chain
from chains.word_chain import run_word_chain
from chains.pdf_chain import run_pdf_chain
from chains.ppt_chain import run_ppt_chain
from chains.video_chain import run_video_chain
from chains.image_chain import run_image_chain
from chains.audio_chain import run_audio_chain
from chains.article_chain import run_article_chain
from chains.url_chain import run_url_chain
from chains.chat_chain import run_chat_chain

load_dotenv()

app = FastAPI(
    title="Summora AI — FastAPI + Pydantic + LangChain Backend",
    description="Backend API connecting the React Split-Screen Studio to your manual LangChain Python chains.",
    version="1.0.0",
)

# Enable CORS for the React Vite frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "*",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
async def health_check():
    return {
        "status": "ok",
        "engine": "FastAPI + Pydantic + LangChain",
        "tools": [
            "text",
            "youtube",
            "word",
            "pdf",
            "ppt",
            "video",
            "image",
            "audio",
            "article",
            "url",
            "chat",
        ],
    }


# ============================================================================
# 1. TEXT & URL BASED TOOLS (JSON Request Body validated by Pydantic)
# ============================================================================

@app.post("/api/tools/text", response_model=StudioResponse)
async def summarize_text_endpoint(req: TextSummarizeRequest) -> StudioResponse:
    """Calls `backend/chains/text_chain.py`"""
    return await run_text_chain(req)


@app.post("/api/tools/youtube", response_model=StudioResponse)
async def summarize_youtube_endpoint(req: UrlSummarizeRequest) -> StudioResponse:
    """Calls `backend/chains/youtube_chain.py`"""
    return await run_youtube_chain(req)


@app.post("/api/tools/article", response_model=StudioResponse)
async def summarize_article_endpoint(req: UrlSummarizeRequest) -> StudioResponse:
    """Calls `backend/chains/article_chain.py`"""
    return await run_article_chain(req)


@app.post("/api/tools/url", response_model=StudioResponse)
async def summarize_url_endpoint(req: UrlSummarizeRequest) -> StudioResponse:
    """Calls `backend/chains/url_chain.py`"""
    return await run_url_chain(req)


# ============================================================================
# 2. FILE UPLOAD TOOLS (Multipart Form + Optional Raw Text Fallback)
# ============================================================================

@app.post("/api/tools/word", response_model=StudioResponse)
async def summarize_word_endpoint(
    file: Optional[UploadFile] = File(default=None),
    raw_text: str = Form(default=""),
    filename: str = Form(default="document.docx"),
    summary_style: str = Form(default="short"),
    translate_enabled: bool = Form(default=False),
    target_language: str = Form(default="en"),
) -> StudioResponse:
    """Calls `backend/chains/word_chain.py`"""
    file_bytes = await file.read() if file else None
    actual_name = file.filename if file and file.filename else filename
    return await run_word_chain(
        file_bytes=file_bytes,
        filename=actual_name,
        raw_text=raw_text,
        summary_style=summary_style,
        translate_enabled=translate_enabled,
        target_language=target_language,
    )


@app.post("/api/tools/pdf", response_model=StudioResponse)
async def summarize_pdf_endpoint(
    file: Optional[UploadFile] = File(default=None),
    raw_text: str = Form(default=""),
    filename: str = Form(default="document.pdf"),
    summary_style: str = Form(default="short"),
    translate_enabled: bool = Form(default=False),
    target_language: str = Form(default="en"),
) -> StudioResponse:
    """Calls `backend/chains/pdf_chain.py`"""
    file_bytes = await file.read() if file else None
    actual_name = file.filename if file and file.filename else filename
    return await run_pdf_chain(
        file_bytes=file_bytes,
        filename=actual_name,
        raw_text=raw_text,
        summary_style=summary_style,
        translate_enabled=translate_enabled,
        target_language=target_language,
    )


@app.post("/api/tools/ppt", response_model=StudioResponse)
async def summarize_ppt_endpoint(
    file: Optional[UploadFile] = File(default=None),
    raw_text: str = Form(default=""),
    filename: str = Form(default="presentation.pptx"),
    summary_style: str = Form(default="short"),
    translate_enabled: bool = Form(default=False),
    target_language: str = Form(default="en"),
) -> StudioResponse:
    """Calls `backend/chains/ppt_chain.py`"""
    file_bytes = await file.read() if file else None
    actual_name = file.filename if file and file.filename else filename
    return await run_ppt_chain(
        file_bytes=file_bytes,
        filename=actual_name,
        raw_text=raw_text,
        summary_style=summary_style,
        translate_enabled=translate_enabled,
        target_language=target_language,
    )


@app.post("/api/tools/video", response_model=StudioResponse)
async def summarize_video_endpoint(
    file: Optional[UploadFile] = File(default=None),
    raw_text: str = Form(default=""),
    filename: str = Form(default="video.mp4"),
    summary_style: str = Form(default="short"),
    translate_enabled: bool = Form(default=False),
    target_language: str = Form(default="en"),
) -> StudioResponse:
    """Calls `backend/chains/video_chain.py`"""
    file_bytes = await file.read() if file else None
    actual_name = file.filename if file and file.filename else filename
    return await run_video_chain(
        file_bytes=file_bytes,
        filename=actual_name,
        raw_text=raw_text,
        summary_style=summary_style,
        translate_enabled=translate_enabled,
        target_language=target_language,
    )


@app.post("/api/tools/image", response_model=StudioResponse)
async def summarize_image_endpoint(
    file: Optional[UploadFile] = File(default=None),
    raw_text: str = Form(default=""),
    filename: str = Form(default="image.png"),
    summary_style: str = Form(default="short"),
    translate_enabled: bool = Form(default=False),
    target_language: str = Form(default="en"),
) -> StudioResponse:
    """Calls `backend/chains/image_chain.py`"""
    file_bytes = await file.read() if file else None
    actual_name = file.filename if file and file.filename else filename
    return await run_image_chain(
        file_bytes=file_bytes,
        filename=actual_name,
        raw_text=raw_text,
        summary_style=summary_style,
        translate_enabled=translate_enabled,
        target_language=target_language,
    )


@app.post("/api/tools/audio", response_model=StudioResponse)
async def summarize_audio_endpoint(
    file: Optional[UploadFile] = File(default=None),
    raw_text: str = Form(default=""),
    filename: str = Form(default="audio.mp3"),
    summary_style: str = Form(default="short"),
    translate_enabled: bool = Form(default=False),
    target_language: str = Form(default="en"),
) -> StudioResponse:
    """Calls `backend/chains/audio_chain.py`"""
    file_bytes = await file.read() if file else None
    actual_name = file.filename if file and file.filename else filename
    return await run_audio_chain(
        file_bytes=file_bytes,
        filename=actual_name,
        raw_text=raw_text,
        summary_style=summary_style,
        translate_enabled=translate_enabled,
        target_language=target_language,
    )


# ============================================================================
# 3. AI CHAT TAB ENDPOINT (Conversational QA over Left-Panel Source)
# ============================================================================

@app.post("/api/tools/chat", response_model=ChatResponse)
async def studio_chat_endpoint(req: ChatRequest) -> ChatResponse:
    """Calls `backend/chains/chat_chain.py`"""
    return await run_chat_chain(req)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
