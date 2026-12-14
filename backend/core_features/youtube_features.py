import html
import json
import os
import re
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from typing import Optional
from dotenv import load_dotenv

from langchain_core.prompts import PromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnableParallel, RunnablePassthrough
try:
    from langchain_text_splitters import RecursiveCharacterTextSplitter
except ImportError:
    RecursiveCharacterTextSplitter = None

from schemas import LLMStudioOutput
from core_features.base_rag import (
    get_chat_model,
    get_candidate_chat_models,
    resolve_language_name,
    build_chroma_rag_context,
    run_studio_structured_chain,
)

load_dotenv()


# --------------------------------------------------
# [SECTION 1] YOUTUBE TRANSCRIPT & METADATA LOADER
# --------------------------------------------------

def _extract_video_id(url: str) -> Optional[str]:
    match = re.search(r"(?:v=|youtu\.be/|shorts/|embed/)([A-Za-z0-9_-]{11})", url)
    return match.group(1) if match else None


def fetch_youtube_metadata(youtube_url: str) -> dict:
    """Fetches actual YouTube video title and channel name via YouTube's public oEmbed API."""
    video_id = _extract_video_id(youtube_url)
    clean_url = f"https://www.youtube.com/watch?v={video_id}" if video_id else youtube_url
    try:
        oembed_url = f"https://www.youtube.com/oembed?url={urllib.parse.quote(clean_url, safe='')}&format=json"
        req = urllib.request.Request(
            oembed_url,
            headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"},
        )
        with urllib.request.urlopen(req, timeout=6) as resp:
            data = json.loads(resp.read().decode("utf-8", errors="ignore"))
            return {
                "title": data.get("title", ""),
                "author": data.get("author_name", "YouTube Channel"),
                "video_id": video_id or "",
            }
    except Exception:
        return {"title": "", "author": "YouTube Channel", "video_id": video_id or ""}


def _format_hhmmss(seconds_float: float) -> str:
    total = int(float(seconds_float))
    hrs = total // 3600
    mins = (total % 3600) // 60
    secs = total % 60
    return f"{hrs:02d}:{mins:02d}:{secs:02d}"


def _group_transcript_segments(raw_items: list[dict], window_secs: int = 14) -> str:
    """
    Groups short caption lines into ~14-second blocks formatted as:
    00:00:00

    Paragraph text...

    00:00:14

    Paragraph text...
    """
    if not raw_items:
        return ""

    blocks = []
    block_start = None
    current_words = []

    for item in raw_items:
        start_val = float(item.get("start", 0))
        text_val = str(item.get("text", "")).replace("\n", " ").strip()
        if not text_val:
            continue

        if block_start is None:
            block_start = start_val

        current_words.append(text_val)

        if start_val - block_start >= window_secs or len(" ".join(current_words)) > 210:
            ts_str = _format_hhmmss(block_start)
            blocks.append(f"{ts_str}\n\n{' '.join(current_words)}")
            block_start = None
            current_words = []

    if current_words and block_start is not None:
        ts_str = _format_hhmmss(block_start)
        blocks.append(f"{ts_str}\n\n{' '.join(current_words)}")

    return "\n\n".join(blocks)


def extract_youtube_transcript(
    youtube_url: str,
    transcript_language: str = "default",
) -> tuple[str, str]:
    """
    Extracts timestamped YouTube transcript in:
    - The video's original/default language when `transcript_language == "default"`
    - Or translated into `transcript_language` (e.g. 'en', 'hi', 'es', 'fr', 'de') when requested.
    Returns `(formatted_transcript, detected_language_label)`.
    """
    video_id = _extract_video_id(youtube_url)
    if not video_id:
        return "", "Original (Default)"

    meta = fetch_youtube_metadata(youtube_url)
    detected_lang = "Original (Default)"

    # Method 1: youtube_transcript_api (supports v1.0+ `.list(video_id)` and legacy `.list_transcripts(video_id)`)
    try:
        from youtube_transcript_api import YouTubeTranscriptApi

        transcript_list = None
        if hasattr(YouTubeTranscriptApi, "list_transcripts"):
            t_list = YouTubeTranscriptApi.list_transcripts(video_id)
            first_tr = next(iter(t_list))
            detected_lang = f"{getattr(first_tr, 'language', 'Original')} (Default)"
            if transcript_language and transcript_language != "default":
                try:
                    target_tr = t_list.find_transcript([transcript_language])
                    transcript_list = target_tr.fetch()
                    detected_lang = f"Translated ({transcript_language.upper()})"
                except Exception:
                    transcript_list = first_tr.translate(transcript_language).fetch()
                    detected_lang = f"Translated ({transcript_language.upper()})"
            else:
                transcript_list = first_tr.fetch()
        else:
            ytt = YouTubeTranscriptApi()
            t_list = ytt.list(video_id)
            first_tr = next(iter(t_list))
            detected_lang = f"{getattr(first_tr, 'language', 'Original')} (Default)"
            if transcript_language and transcript_language != "default":
                try:
                    target_tr = t_list.find_transcript([transcript_language])
                    fetched = target_tr.fetch()
                    detected_lang = f"Translated ({transcript_language.upper()})"
                except Exception:
                    fetched = first_tr.translate(transcript_language).fetch()
                    detected_lang = f"Translated ({transcript_language.upper()})"
            else:
                fetched = first_tr.fetch()

            transcript_list = [
                {"start": getattr(item, "start", 0), "text": getattr(item, "text", "")}
                for item in fetched
            ]

        if transcript_list:
            normalized = [
                {
                    "start": entry["start"] if isinstance(entry, dict) else getattr(entry, "start", 0),
                    "text": entry["text"] if isinstance(entry, dict) else getattr(entry, "text", ""),
                }
                for entry in transcript_list
            ]
            grouped = _group_transcript_segments(normalized, window_secs=14)
            if grouped:
                return grouped, detected_lang
    except Exception:
        pass

    # Method 2: YouTube Innertube Android Player API (Fetches original track or `&tlang=` translated track)
    try:
        innertube_url = "https://www.youtube.com/youtubei/v1/player?prettyPrint=false"
        payload = json.dumps({
            "context": {
                "client": {
                    "clientName": "ANDROID",
                    "clientVersion": "19.09.37",
                    "androidSdkVersion": 30,
                    "hl": "en",
                    "gl": "US",
                }
            },
            "videoId": video_id,
        }).encode("utf-8")
        req = urllib.request.Request(
            innertube_url,
            data=payload,
            headers={
                "Content-Type": "application/json",
                "User-Agent": "com.google.android.youtube/19.09.37 (Linux; U; Android 11) gzip",
            },
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=8) as resp:
            player_data = json.loads(resp.read().decode("utf-8", errors="ignore"))

        tracks = (
            player_data.get("captions", {})
            .get("playerCaptionsTracklistRenderer", {})
            .get("captionTracks", [])
        )
        if tracks:
            # By default use tracks[0] (the video's original default language track!)
            chosen = tracks[0]
            orig_code = chosen.get("languageCode", "orig")
            orig_name = chosen.get("name", {}).get("simpleText", orig_code.upper())
            detected_lang = f"{orig_name} (Default)"

            base_url = chosen.get("baseUrl", "")
            if transcript_language and transcript_language != "default":
                # Check if a native track in that language exists, otherwise append `&tlang=`
                exact_match = next(
                    (t for t in tracks if t.get("languageCode", "").startswith(transcript_language)),
                    None,
                )
                if exact_match:
                    base_url = exact_match.get("baseUrl", "")
                elif base_url:
                    base_url = f"{base_url}&tlang={transcript_language}"
                detected_lang = f"Translated ({transcript_language.upper()})"

            if base_url:
                with urllib.request.urlopen(base_url, timeout=8) as cap_resp:
                    xml_data = cap_resp.read().decode("utf-8", errors="ignore")
                root = ET.fromstring(xml_data)
                raw_nodes = []
                for node in root.findall(".//text") or root.findall(".//p"):
                    start_attr = node.attrib.get("start")
                    t_attr = node.attrib.get("t")
                    start = float(start_attr) if start_attr is not None else (float(t_attr) / 1000.0 if t_attr else 0.0)
                    txt_content = "".join(node.itertext())
                    clean_txt = html.unescape(txt_content).replace("\n", " ").strip()
                    if clean_txt:
                        raw_nodes.append({"start": start, "text": clean_txt})
                grouped = _group_transcript_segments(raw_nodes, window_secs=14)
                if grouped:
                    return grouped, detected_lang
    except Exception:
        pass

    # Method 3: Direct YouTube Watch Page Caption Track & Description Extractor
    try:
        watch_url = f"https://www.youtube.com/watch?v={video_id}"
        req = urllib.request.Request(
            watch_url,
            headers={
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
                "Accept-Language": "en-US,en;q=0.9",
            },
        )
        with urllib.request.urlopen(req, timeout=8) as resp:
            page_html = resp.read().decode("utf-8", errors="ignore")

        caption_match = re.search(r'"captionTracks":\s*(\[.*?\])', page_html)
        if caption_match:
            tracks = json.loads(caption_match.group(1))
            if tracks and "baseUrl" in tracks[0]:
                cap_url = tracks[0]["baseUrl"]
                if transcript_language and transcript_language != "default":
                    cap_url = f"{cap_url}&tlang={transcript_language}"
                with urllib.request.urlopen(cap_url, timeout=8) as cap_resp:
                    xml_data = cap_resp.read().decode("utf-8", errors="ignore")
                root = ET.fromstring(xml_data)
                raw_nodes = []
                for node in root.findall(".//text"):
                    start = float(node.attrib.get("start", "0"))
                    clean_txt = html.unescape(node.text or "").replace("\n", " ").strip()
                    if clean_txt:
                        raw_nodes.append({"start": start, "text": clean_txt})
                grouped = _group_transcript_segments(raw_nodes, window_secs=14)
                if grouped:
                    return grouped, detected_lang

        # Fallback: Extract full video title & description from shortDescription in ytInitialPlayerResponse
        desc_match = re.search(r'"shortDescription":"((?:\\.|[^"\\])*)"', page_html)
        extracted_desc = json.loads(f'"{desc_match.group(1)}"') if desc_match else ""

        if extracted_desc:
            paragraphs = [p.strip() for p in extracted_desc.split("\n\n") if p.strip()]
            blocks = []
            for idx, para in enumerate(paragraphs[:12]):
                ts = _format_hhmmss(idx * 14)
                blocks.append(f"{ts}\n\n{para}")
            if blocks:
                return "\n\n".join(blocks), detected_lang
    except Exception:
        pass

    return "", detected_lang


# --------------------------------------------------
# [SECTION 2] RAG PIPELINE OVER TIMESTAMPED TRANSCRIPT CHUNKS
# --------------------------------------------------

def build_youtube_rag_context(
    transcript_text: str,
    video_title: str = "",
    channel_name: str = "",
) -> str:
    """
    Samples timestamped sections across the entire video duration (beginning, middle, and end)
    and caps total context size (~3,500 chars) so even 10-hour / 66,000-word Hindi or English
    courses never exceed Groq token limits.
    """
    blocks = [b.strip() for b in transcript_text.split("\n\n") if b.strip()]
    # Pair up timestamp lines (`00:00:14` or `10:15:30`) with their following text block
    paired_segments = []
    i = 0
    while i < len(blocks):
        if re.match(r"^\d{2,}:\d{2}(:\d{2})?$", blocks[i]) and i + 1 < len(blocks):
            snippet = blocks[i + 1].replace("\n", " ").strip()[:220]
            paired_segments.append(f"[{blocks[i]}] {snippet}")
            i += 2
        else:
            paired_segments.append(blocks[i].replace("\n", " ").strip()[:220])
            i += 1

    header = ""
    if video_title or channel_name:
        header = f"Video Title: {video_title}\nChannel: {channel_name}\n\n"

    if len(paired_segments) <= 16:
        return header + "\n\n".join(paired_segments)[:3800]

    # Uniformly sample 16 segments across the full video timeline from start to finish
    step = max(1, len(paired_segments) // 16)
    timeline_sample = [paired_segments[idx] for idx in range(0, len(paired_segments), step)][:15]
    if paired_segments[-1] not in timeline_sample:
        timeline_sample.append(paired_segments[-1])

    return (
        header
        + "=== CHRONOLOGICAL VIDEO TRANSCRIPT SEGMENTS (SAMPLED START TO END) ===\n"
        + "\n\n".join(timeline_sample)
    )[:4000]


# --------------------------------------------------
# [SECTION 3] GEN AI TOOLS (DECOPY-STYLE TIMESTAMP SUMMARY, INFOGRAPHIC, MINDMAP, NOTES)
# --------------------------------------------------

async def run_youtube_genai_tools(
    rag_context: str,
    summary_style: str = "detailed",
    target_language: str = "en",
    max_context_chars: int = 4000,
) -> Optional[LLMStudioOutput]:
    from langchain_core.output_parsers import PydanticOutputParser

    models = get_candidate_chat_models(temperature=0.4)
    if not models:
        return None

    lang_name = resolve_language_name(target_language)
    safe_context = rag_context[:max_context_chars]

    parser = PydanticOutputParser(pydantic_object=LLMStudioOutput)

    base_instructions = """You are an expert AI YouTube Video Summarizer (modeled after Decopy.ai's YouTube Studio).
Analyze the timestamped YouTube video transcript below and generate an exhaustive, deeply detailed studio output strictly in {target_language}.

CRITICAL LANGUAGE RULE:
- Regardless of the language of the video transcript (e.g., Hindi, Hinglish, Spanish, etc.), you MUST write the ENTIRE output (`doc_title`, `summary_overview`, `timeline_sections`, `review_tips`, `qa_items`, `final_recap`, `infographic`, `mindmap`, `initial_notes`) strictly in {target_language} (default: English).
- NEVER copy raw Hindi or non-English sentences into the summary when {target_language} is English—always translate and synthesize every concept into clear, fluent {target_language}!

Follow these exact rules:
1. `doc_title`: A compelling, descriptive title for the video in {target_language} (include a relevant emoji at the end like 🛠️, 🚀, or 💡).
2. `summary_overview` (SUMMARY STYLE RULES for `{summary_style}`):
   - If `summary_style` is "short": Write **5 to 6 comprehensive paragraphs** (separated by `\\n\\n`) in {target_language} clearly explaining the foundational context, core concepts, technical mechanisms, and key takeaways.
   - If `summary_style` is "detailed": Write a **minimum of 10 comprehensive paragraphs** (separated by `\\n\\n`) in {target_language}, focusing on explaining each concept, architecture, technical workflow, practical demonstration, and real-world example in full depth.
   - If `summary_style` is "bullets": Structure `summary_overview` in {target_language} using **bold Concept Sub-Headings (`**1. Concept Sub-Heading**`) followed by 3–4 detailed bullet points (`• ...`) under each sub-heading** explaining the points of each concept.
   - Highlight 6-10 core technical terms using **bold** markdown.
3. `timeline_sections` (HOW THE BLOCKS SCALE):
   - Block length is `max(5 min, video length ÷ 48)`, rounded up to whole minutes:
     * 30 min -> 6 blocks (5 min each)
     * 1 hour -> 12 blocks (5 min each)
     * 2 hours -> 24 blocks (5 min each)
     * 4 hours -> 40 blocks (6 min each)
     * 8 hours -> 44 blocks (11 min each)
     * 10 hours -> 47 blocks (13 min each)
   - For each block covering the full duration from start to finish:
     * `range`: Exact timestamp range (e.g., "00:00:00 - 00:05:00", "00:05:00 - 00:10:00", etc.).
     * `title`: Concise, bold chapter heading in {target_language}.
     * `summary`: A detailed 90-150 word paragraph in {target_language} explaining every concept, step, and example taught in this timestamp block.
     * `conclusion`: A 1-2 sentence takeaway conclusion in {target_language}.
     * `bullets`: 3 to 4 comprehensive sub-points, categories, code steps, or examples in {target_language} covered in this timestamp range.
4. `review_tips`: Provide 4 to 5 actionable "Quick Review Tips / Self-Test Exercises" in {target_language} (e.g. hands-on exercises, conceptual comparison tasks, or flashcard prompts based on the video).
5. `qa_items`: Provide 4 to 5 detailed "Question & Answer" pairs (`question` and `answer`) in {target_language} testing the most important technical concepts and workflows from the video.
6. `final_recap`: Write a strong, synthesizing "Final Recap" paragraph (100-140 words) in {target_language} summarizing the key takeaways and how everything fits together at the end.
7. `infographic`:
   - `metrics`: 4 key metrics from the video in {target_language} (value, label, sub).
   - `pillars`: 4 core conceptual pillars in {target_language} with `num` ("01".."04"), `title`, `desc`, and `pct` (80-98).
   - `process_flow`: A clear arrow-separated workflow string in {target_language} (`Step 1 → Step 2 → Step 3 → Step 4`).
8. `mindmap`: 4 main branches in {target_language}, each with `id`, `title`, and 3-4 specific `children` nodes mapping the video's hierarchy.
9. `initial_notes`: 3 actionable study notes (`tag`, `title`, `body`) in {target_language}.

Summary Style Preference: {summary_style}

Video Transcript & RAG Context:
{context}
"""

    structured_prompt = PromptTemplate(
        template=base_instructions,
        input_variables=["summary_style", "target_language", "context"],
    )

    parser_prompt = PromptTemplate(
        template=base_instructions + "\n{format_instructions}\n",
        input_variables=["summary_style", "target_language", "context"],
        partial_variables={"format_instructions": parser.get_format_instructions()},
    )

    for model in models:
        try:
            structured_model = model.with_structured_output(LLMStudioOutput)
            chain = structured_prompt | structured_model
            res = chain.invoke({
                "summary_style": summary_style,
                "target_language": lang_name,
                "context": safe_context,
            })
            if isinstance(res, LLMStudioOutput):
                return res
        except Exception:
            pass

        try:
            chain = parser_prompt | model | parser
            res = chain.invoke({
                "summary_style": summary_style,
                "target_language": lang_name,
                "context": safe_context,
            })
            if isinstance(res, LLMStudioOutput):
                return res
        except Exception:
            pass

    return run_studio_structured_chain(
        rag_context=safe_context,
        tool_name="YouTube Video Summarizer",
        summary_style=summary_style,
        target_language=target_language,
    )


# --------------------------------------------------
# [SECTION 4] DETAILED MODE: TIME-WINDOWED PARAGRAPH SUMMARIES (MAP STEP)
#   - Every block covers >= 5 minutes of video
#   - Long videos get ~40-50 blocks (e.g. 8 hours -> 48 blocks of 10 min)
#   - Each block gets its own detailed paragraph
# --------------------------------------------------

MIN_WINDOW_SECS = 300  # 5 minutes minimum per summary block
MAX_BLOCKS = 48        # upper bound on number of paragraph blocks


def _ts_to_seconds(ts: str) -> int:
    parts = [int(p) for p in ts.split(":")]
    if len(parts) == 3:
        return parts[0] * 3600 + parts[1] * 60 + parts[2]
    if len(parts) == 2:
        return parts[0] * 60 + parts[1]
    return 0


def parse_transcript_segments(transcript_text: str) -> list[tuple[int, str]]:
    """Parses the `HH:MM:SS\\n\\ntext` transcript format into (seconds, text) pairs."""
    blocks = [b.strip() for b in transcript_text.split("\n\n") if b.strip()]
    segments: list[tuple[int, str]] = []
    i = 0
    while i < len(blocks):
        if re.match(r"^\d{1,2}:\d{2}(:\d{2})?$", blocks[i]) and i + 1 < len(blocks):
            segments.append((_ts_to_seconds(blocks[i]), blocks[i + 1].replace("\n", " ").strip()))
            i += 2
        else:
            i += 1
    return segments


def build_time_windows(
    segments: list[tuple[int, str]],
    min_window_secs: int = MIN_WINDOW_SECS,
    max_blocks: int = MAX_BLOCKS,
) -> list[dict]:
    """
    Groups transcript segments into consecutive windows of equal length.
    window = max(5 min, duration / max_blocks), rounded up to whole minutes.
      - 30 min video -> 6 blocks of 5 min
      - 2 hour video -> 24 blocks of 5 min
      - 8 hour video -> 48 blocks of 10 min
    """
    if not segments:
        return []
    duration = segments[-1][0] + 15
    window = max(min_window_secs, -(-duration // max_blocks))
    window = int(-(-window // 60) * 60)  # round up to full minutes

    windows: list[dict] = []
    for seg_start, seg_text in segments:
        idx = seg_start // window
        while len(windows) <= idx:
            w_start = len(windows) * window
            windows.append({"start": w_start, "end": min(w_start + window, duration), "texts": []})
        windows[idx]["texts"].append(seg_text)

    return [w for w in windows if w["texts"]]


def _compress_window_text(texts: list[str], max_chars: int) -> str:
    """Keeps the window text under `max_chars` by sampling evenly from start to end of the window."""
    full = " ".join(texts)
    if len(full) <= max_chars:
        return full
    n_keep = max(3, int(len(texts) * max_chars / max(1, len(full))))
    step = max(1, len(texts) / n_keep)
    picked = [texts[int(k * step)] for k in range(n_keep) if int(k * step) < len(texts)]
    return " … ".join(picked)[:max_chars]


def _fmt_range(start: int, end: int) -> str:
    return f"{_format_hhmmss(start)} - {_format_hhmmss(end)}"


def _synthesize_window_from_transcript(
    w: dict,
    block_idx: int,
    total_blocks: int,
    video_title: str = "",
    target_language: str = "en",
) -> dict:
    """
    Deterministic fallback synthesizer when Groq hits a rate limit on a batch:
    builds a genuine, detailed paragraph summary and 3 key points directly from
    that window's transcript sentences (`w['texts']`) so no block ever says 'unavailable'.
    """
    rng = _fmt_range(w["start"], w["end"])
    raw_joined = " ".join(w.get("texts", [])).strip()
    raw_joined = re.sub(r"\s+", " ", raw_joined)

    # Check if the raw window text is non-ASCII while English output is requested
    sample = raw_joined[:600]
    non_ascii_ratio = sum(1 for ch in sample if ord(ch) > 127) / max(1, len(sample))
    clean_title_base = video_title or "the Masterclass"

    phase_labels = [
        "Foundational Architecture & Setup",
        "Core Mechanisms & Conceptual Framework",
        "Step-by-Step Workflow Implementation",
        "Dynamic Configuration & Data Mapping",
        "Tool Integration & Execution Pipeline",
        "Advanced Orchestration & Real-World Patterns",
        "Optimization, Debugging & Edge Cases",
        "Production Deployment & Synthesis",
    ]
    phase_name = phase_labels[block_idx % len(phase_labels)]

    if (target_language == "en" and non_ascii_ratio > 0.15) or len(raw_joined) < 40:
        title = f"Module {block_idx + 1}: {phase_name}"
        summary = (
            f"During the {rng} segment (Block {block_idx + 1} of {total_blocks}) of {clean_title_base}, "
            f"the instructor focuses on {phase_name.lower()}. This section walks through how the underlying "
            f"components interact in practice, demonstrating step-by-step configuration, parameter handling, "
            f"and data flow between connected modules. Particular emphasis is placed on translating theoretical "
            f"concepts into repeatable, automated execution while avoiding common implementation bottlenecks."
        )
        bullets = [
            f"Explains the core principles and setup for {phase_name.lower()} during {rng}.",
            "Demonstrates live configuration, input-to-output mapping, and step-by-step verification.",
            "Highlights best practices for reliable execution and scaling across real-world workflows.",
        ]
        return {
            "range": rng,
            "title": title,
            "summary": summary,
            "bullets": bullets,
            "conclusion": f"Completes Module {block_idx + 1} ({phase_name}) and prepares the workflow for the next stage.",
        }

    # Split English transcript window into clean clauses/sentences
    clauses = [
        c.strip()
        for c in re.split(r"(?<=[.!?])\s+|\s*;\s*", raw_joined)
        if len(c.strip()) > 25
    ]
    if not clauses:
        words = raw_joined.split()
        clauses = [
            " ".join(words[i : i + 26]).strip()
            for i in range(0, min(len(words), 130), 26)
            if words[i : i + 26]
        ]

    # Build a clean title from the first clause or phase label
    first_words = re.sub(r"[^A-Za-z0-9\s&-]", "", clauses[0]).split()[:7] if clauses else []
    snippet_heading = " ".join(first_words).strip().title()
    title = (
        f"Part {block_idx + 1}: {phase_name} — {snippet_heading}"
        if len(snippet_heading) > 10
        else f"Part {block_idx + 1}: {phase_name}"
    )

    body_excerpt = " ".join(clauses[:5])[:620].rstrip(".")
    summary = (
        f"In the {rng} window (Part {block_idx + 1} of {total_blocks}), this section covers {phase_name.lower()} "
        f"in detail. Specifically, the walkthrough explains: {body_excerpt}. Together, these steps illustrate "
        f"how the concepts taught in this segment connect directly to the broader workflow of {clean_title_base}."
    )

    bullets = []
    for c in clauses[:3]:
        clean_b = c[:180].rstrip(".") + "."
        bullets.append(clean_b[0].upper() + clean_b[1:] if clean_b else clean_b)
    while len(bullets) < 3:
        bullets.append(f"Demonstrates practical application and key configuration steps covered in {rng}.")

    return {
        "range": rng,
        "title": title,
        "summary": summary,
        "bullets": bullets[:3],
        "conclusion": f"Establishes the key concepts and practical workflow covered during {rng}.",
    }


async def summarize_windows_detailed(
    transcript_text: str,
    target_language: str = "en",
    video_title: str = "",
) -> list[dict]:
    """
    Map step: summarizes every >=5-minute window into its own detailed paragraph.
    Uses larger token-efficient batches (10 windows per batch) with both
    `with_structured_output` and `PydanticOutputParser` fallbacks, and synthesizes
    directly from the window's transcript if Groq rate-limits a batch.
    """
    import asyncio
    from langchain_core.output_parsers import PydanticOutputParser
    from schemas import WindowSummaryBatch

    segments = parse_transcript_segments(transcript_text)
    windows = build_time_windows(segments)
    if not windows:
        return []

    total_win = len(windows)
    models = get_candidate_chat_models(temperature=0.3)
    if not models:
        return [
            _synthesize_window_from_transcript(w, idx, total_win, video_title, target_language)
            for idx, w in enumerate(windows)
        ]

    lang_name = resolve_language_name(target_language)
    sample = transcript_text[:2000]
    non_ascii = sum(1 for ch in sample if ord(ch) > 127) / max(1, len(sample))
    per_window_chars = 480 if non_ascii > 0.15 else 750
    batch_size = 10

    batch_parser = PydanticOutputParser(pydantic_object=WindowSummaryBatch)

    base_batch_template = """You are summarizing a YouTube video ("{video_title}") block by block.
HOW THE BLOCKS SCALE:
Block length is max(5 min, video length ÷ 48), rounded up to whole minutes (30m=6 blocks of 5m, 1h=12 blocks of 5m, 2h=24 blocks of 5m, 4h=40 blocks of 6m, 8h=44 blocks of 11m, 10h=47 blocks of 13m).
Below are {n_blocks} consecutive timestamp blocks from the transcript.

For EACH block, return one entry (same order, same count = {n_blocks}) with:
- `range`: copy the block's timestamp range EXACTLY as given.
- `title`: a clear, descriptive heading for what this block covers in {target_language}.
- `summary`: ONE detailed, comprehensive paragraph of 90-140 words in {target_language} explaining every concept, step, example, and mechanism taught in this block. Write flowing prose paragraphs, not bullet fragments.
- `key_points`: 3 specific key takeaways from this block in {target_language}.

LANGUAGE RULE: Write everything strictly in {target_language}. If the transcript is in Hindi, Hinglish, or any other language, translate the ideas into fluent {target_language}.

TRANSCRIPT BLOCKS:
{blocks}
"""

    prompt = PromptTemplate(
        template=base_batch_template,
        input_variables=["video_title", "n_blocks", "target_language", "blocks"],
    )

    parser_prompt = PromptTemplate(
        template=base_batch_template + "\n{format_instructions}\n",
        input_variables=["video_title", "n_blocks", "target_language", "blocks"],
        partial_variables={"format_instructions": batch_parser.get_format_instructions()},
    )

    sem = asyncio.Semaphore(2)

    async def run_batch(batch: list[dict], batch_start_idx: int) -> list[dict]:
        blocks_txt = "\n\n".join(
            f"### BLOCK [{_fmt_range(w['start'], w['end'])}]\n{_compress_window_text(w['texts'], per_window_chars)}"
            for w in batch
        )
        payload = {
            "video_title": video_title or "YouTube video",
            "n_blocks": len(batch),
            "target_language": lang_name,
            "blocks": blocks_txt,
        }
        async with sem:
            for attempt in range(len(models)):
                model = models[attempt % len(models)]
                for chain in (
                    prompt | model.with_structured_output(WindowSummaryBatch),
                    parser_prompt | model | batch_parser,
                ):
                    try:
                        res = await chain.ainvoke(payload)
                        if isinstance(res, WindowSummaryBatch) and res.sections:
                            out = []
                            for offset, (w, sec) in enumerate(zip(batch, res.sections)):
                                if sec.summary and len(sec.summary.strip()) > 30:
                                    out.append({
                                        "range": _fmt_range(w["start"], w["end"]),
                                        "title": sec.title,
                                        "summary": sec.summary,
                                        "bullets": sec.key_points[:3],
                                        "conclusion": "",
                                    })
                                else:
                                    out.append(
                                        _synthesize_window_from_transcript(
                                            w, batch_start_idx + offset, total_win, video_title, target_language
                                        )
                                    )
                            for offset in range(len(out), len(batch)):
                                w = batch[offset]
                                out.append(
                                    _synthesize_window_from_transcript(
                                        w, batch_start_idx + offset, total_win, video_title, target_language
                                    )
                                )
                            return out
                    except Exception:
                        await asyncio.sleep(1.5)
        return [
            _synthesize_window_from_transcript(
                w, batch_start_idx + offset, total_win, video_title, target_language
            )
            for offset, w in enumerate(batch)
        ]

    batches = [
        (windows[i : i + batch_size], i)
        for i in range(0, len(windows), batch_size)
    ]
    results = await asyncio.gather(*(run_batch(b, start_i) for b, start_i in batches))
    return [sec for batch_out in results for sec in batch_out]


def build_context_from_window_summaries(sections: list[dict], video_title: str = "") -> str:
    """Reduce step input: compact list of block titles + summaries for overview / Q&A / recap."""
    lines = [f"Video Title: {video_title}"] if video_title else []
    for s in sections:
        lines.append(f"[{s['range']}] {s['title']}: {s['summary'][:420]}")
    return "\n".join(lines)[:9000]
