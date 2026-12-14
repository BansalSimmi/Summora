from typing import List, Literal, Optional
from pydantic import BaseModel, Field


# ============================================================================
# 1. REQUEST MODELS (React Frontend -> FastAPI Backend)
# ============================================================================

SummaryStyleType = Literal["short", "detailed", "bullets"]


class TextSummarizeRequest(BaseModel):
    """Request body for POST /api/tools/text"""
    text: str = Field(..., min_length=1, description="Raw text, essay, report, or transcript to summarize")
    summary_style: SummaryStyleType = Field(
        default="short",
        description="Desired summary format: 'short', 'detailed', or 'bullets'",
    )
    translate_enabled: bool = Field(default=False, description="Whether to translate the output")
    target_language: str = Field(default="en", description="ISO language code or name (e.g. 'en', 'es', 'fr', 'hi')")


class UrlSummarizeRequest(BaseModel):
    """Request body for POST /api/tools/youtube, /api/tools/article, /api/tools/url"""
    url: str = Field(..., description="YouTube video URL, article URL, or webpage link")
    raw_text: Optional[str] = Field(default=None, description="Optional raw pasted article text")
    summary_style: SummaryStyleType = Field(default="short")
    translate_enabled: bool = Field(default=False)
    target_language: str = Field(default="en")
    transcript_language: str = Field(
        default="default",
        description="Language for left-panel YouTube transcript: 'default' (video's native language) or ISO code like 'en', 'hi', 'es', 'fr', 'de'",
    )


class ChatMessageItem(BaseModel):
    role: Literal["user", "assistant"]
    text: str


class ChatRequest(BaseModel):
    """Request body for POST /api/tools/chat (AI Chat tab in Split-Screen Studio)"""
    tool_id: str = Field(default="text", description="Which tool studio is active")
    doc_title: str = Field(default="Document", description="Title of the current source")
    source_text: str = Field(..., description="The extracted text/transcript displayed on the left panel")
    question: str = Field(..., min_length=1, description="User's question in AI Chat")
    history: List[ChatMessageItem] = Field(default_factory=list, description="Previous chat messages")


class ChatResponse(BaseModel):
    """Response body for POST /api/tools/chat"""
    answer: str = Field(..., description="Markdown-formatted answer from your LangChain QA chain")


# ============================================================================
# 2. STRUCTURED OUTPUT MODELS FOR LANGCHAIN & SPLIT-SCREEN STUDIO UI
#    Pass `LLMStudioOutput` directly to `llm.with_structured_output(LLMStudioOutput)`
#    or `PydanticOutputParser(pydantic_object=LLMStudioOutput)`!
# ============================================================================

class TimelineSection(BaseModel):
    range: str = Field(
        ...,
        description="Timestamp or section label, e.g. '00:00 – 04:00', 'Section 01 · Pages 1–4', or 'Slides 01 – 05'",
    )
    title: str = Field(..., description="Heading for this section or chapter")
    bullets: List[str] = Field(
        ...,
        description="3 to 4 concise bullet points summarizing key facts in this section",
    )
    conclusion: str = Field(
        ...,
        description="1-sentence italicized takeaway conclusion for this section",
    )
    summary: str = Field(
        default="",
        description="Detailed multi-sentence paragraph summary of everything explained in this timestamp block",
    )


class WindowSummary(BaseModel):
    range: str = Field(..., description="The exact timestamp range given for this block, copied verbatim")
    title: str = Field(..., description="Short descriptive heading for this block")
    summary: str = Field(
        ...,
        description="A detailed paragraph (90-150 words) explaining what is taught/discussed in this block",
    )
    key_points: List[str] = Field(
        default_factory=list,
        description="2-3 short key takeaways from this block",
    )


class WindowSummaryBatch(BaseModel):
    sections: List[WindowSummary] = Field(
        ..., description="One entry per input timestamp block, in the same order"
    )



class InfographicMetric(BaseModel):
    value: str = Field(..., description="Short high-impact stat or metric, e.g. '73%', '2.8 hrs', '86B', '4x'")
    label: str = Field(..., description="2-3 word title for the metric, e.g. 'Time Saved'")
    sub: str = Field(..., description="Short context caption under the metric")


class InfographicPillar(BaseModel):
    num: str = Field(..., description="Two-digit pillar number, e.g. '01', '02', '03', '04'")
    title: str = Field(..., description="Pillar heading")
    desc: str = Field(..., description="1-2 sentence explanation of this pillar")
    pct: int = Field(
        default=85,
        ge=10,
        le=100,
        description="Salience/importance percentage from 10 to 100 for the visual progress bar",
    )


class InfographicData(BaseModel):
    metrics: List[InfographicMetric] = Field(
        ...,
        description="4 key quantitative or structural metrics for the Infographic top cards",
    )
    pillars: List[InfographicPillar] = Field(
        ...,
        description="4 core thematic pillars for the Infographic grid",
    )
    process_flow: str = Field(
        default="Input Source → Semantic Parsing → Concept Synthesis → Actionable Output",
        description="A single-line arrow flow summarizing the progression or mechanism in the source",
    )


class MindMapBranch(BaseModel):
    id: str = Field(..., description="Short unique slug for the branch, e.g. 'core', 'methods'")
    title: str = Field(..., description="Primary branch node title")
    children: List[str] = Field(
        ...,
        description="3 child leaf nodes under this branch",
    )


class NoteItem(BaseModel):
    tag: str = Field(
        default="Key Insight",
        description="Category tag such as 'Key Insight', 'Action Item', 'Important Quote', or 'Core Concept'",
    )
    title: str = Field(..., description="Short title for the note card")
    body: str = Field(..., description="Detailed note content")


class QAItem(BaseModel):
    question: str = Field(..., description="Important self-test or FAQ question about the video/document")
    answer: str = Field(..., description="Clear, comprehensive answer to the question based on the source")


class LLMStudioOutput(BaseModel):
    """
    Use this model directly in LangChain:
        structured_llm = llm.with_structured_output(LLMStudioOutput)
    """
    doc_title: str = Field(..., description="Clean, descriptive title for the document or source")
    summary_overview: str = Field(
        ...,
        description="Main executive summary (use **bold** around 3-5 key concepts). Length/format should match summary_style.",
    )
    timeline_sections: List[TimelineSection] = Field(
        ...,
        description="Detailed structured timeline/section breakdowns with comprehensive bullets and conclusion",
    )
    review_tips: List[str] = Field(
        default_factory=list,
        description="4 to 5 Quick Review Tips / Self-Test Exercises to help the reader master and test their understanding",
    )
    qa_items: List[QAItem] = Field(
        default_factory=list,
        description="4 to 5 Question & Answer pairs covering key concepts, definitions, and practical mechanisms",
    )
    final_recap: str = Field(
        default="",
        description="Comprehensive concluding Recap paragraph synthesizing the entire session/document at the end",
    )
    infographic: InfographicData = Field(
        ...,
        description="Visual infographic metrics, 4 pillars, and process flow",
    )
    mindmap: List[MindMapBranch] = Field(
        ...,
        description="4 mind map branches, each with 3 child leaf nodes",
    )
    initial_notes: List[NoteItem] = Field(
        ...,
        description="3 pre-populated study/executive notes extracted from the source",
    )


class StudioResponse(LLMStudioOutput):
    """
    Full API response returned by FastAPI to the React Split-Screen Studio.
    Combines the LangChain `LLMStudioOutput` with source metadata for the Left Panel.
    """
    tool_id: str = Field(..., description="ID of the tool (e.g. 'text', 'pdf', 'youtube')")
    extracted_source_text: str = Field(
        ...,
        description="Full extracted text or transcript displayed on the Left Side of the split-screen webpage",
    )
    native_transcript_language: str = Field(
        default="Original (Default)",
        description="Detected native language of the video/source transcript",
    )
    source_badge: str = Field(
        default="Parsed via FastAPI + LangChain",
        description="Metadata badge shown on the left panel",
    )
    word_count: int = Field(default=0, description="Total word count of the extracted source text")
    language: str = Field(default="en", description="Output language code")
    backend_engine: str = Field(
        default="FastAPI + Pydantic + LangChain",
        description="Identifier confirming the response came from the Python backend",
    )
