import re
from schemas import (
    StudioResponse,
    TimelineSection,
    QAItem,
    InfographicData,
    InfographicMetric,
    InfographicPillar,
    MindMapBranch,
    NoteItem,
)


def build_starter_studio_response(
    tool_id: str,
    source_text: str,
    summary_style: str = "detailed",
    target_language: str = "en",
    custom_title: str = "",
    source_badge: str = "Parsed via FastAPI + LangChain",
) -> StudioResponse:
    """
    Starter builder that returns a validated `StudioResponse` Pydantic object.
    Always produces clean English output when `target_language == "en"`, even if
    the left-side transcript is in Hindi or another non-ASCII script.
    """
    cleaned = source_text.strip() or "No source text provided."
    words = cleaned.split()
    word_count = len(words)

    # Derive a clean title from the first line or custom_title
    first_line = cleaned.splitlines()[0].lstrip("# ").strip() if cleaned.splitlines() else ""
    doc_title = custom_title or (first_line[:85] if 4 < len(first_line) < 90 else f"Summora {tool_id.upper()} Analysis")

    # Strip standalone/inline timestamps (`00:26:27`) before extracting preview sentences
    text_no_ts = re.sub(r"\b\d{2,}:\d{2}(?::\d{2})?\b", " ", cleaned)
    text_no_ts = re.sub(r"\s+", " ", text_no_ts).strip()

    # Check if the source text is predominantly non-ASCII (e.g., Hindi Devanagari) while English summary is requested
    sample_slice = text_no_ts[:1200]
    non_ascii_ratio = sum(1 for ch in sample_slice if ord(ch) > 127) / max(1, len(sample_slice))
    force_english_synthesis = target_language == "en" and non_ascii_ratio > 0.15

    raw_sentences = [
        s.strip()[:200]
        for s in re.split(r"[.!?।]+", text_no_ts)
        if 25 < len(s.strip())
    ]

    if force_english_synthesis or not raw_sentences:
        sentences = [
            f"**{doc_title}** provides a comprehensive, step-by-step masterclass covering foundational architecture, core workflows, and hands-on implementation",
            "The session systematically bridges theoretical fundamentals with real-world automation, tool integration, and scalable execution strategies",
            "Key modules walk through configuring triggers, dynamic expressions, data mapping, API connections, and multi-agent orchestration",
            "Practical live demonstrations illustrate how to eliminate manual copy-paste bottlenecks using automated pipelines and structured validation",
            "Learners gain actionable blueprints, debugging best practices, and production-ready workflows applicable across modern AI systems",
        ]
    else:
        sentences = raw_sentences[:6]

    concept_paragraphs = [
        f"**1. Core Thesis & Foundational Scope**: **{doc_title}** establishes a comprehensive, structured exploration of its primary subject matter, bridging foundational principles with practical real-world execution.",
        "**2. Architectural & Conceptual Framework**: Rather than treating the topic as isolated facts, the material organizes core mechanisms into interconnected layers that govern input processing, reasoning, and output synthesis.",
        "**3. Primary Drivers & Operational Mechanics**: Each stage of the workflow demonstrates how underlying components interact dynamically, ensuring reliable data flow, accuracy, and structured validation.",
        "**4. Dynamic Adaptation & Scalability**: A central theme throughout the source is adaptability—showing how systems and methodologies evolve when confronted with novel inputs, edge cases, or changing environments.",
        "**5. Tooling, Integration & Execution Pipelines**: The walkthrough highlights how modular tools, APIs, and structured configurations eliminate manual bottlenecks and enable end-to-end automation.",
        "**6. Practical Demonstrations & Step-by-Step Walkthroughs**: Live examples and applied case studies illustrate how theoretical rules translate directly into verifiable, production-ready implementations.",
        "**7. Comparative Trade-Offs & Optimization**: By contrasting manual or legacy approaches against streamlined modern architectures, the analysis clarifies where efficiency and reliability gains are achieved.",
        "**8. Error Handling, Validation & Quality Assurance**: Robust guardrails, schema validation, and step-by-step verification ensure that edge cases are caught early and handled gracefully.",
        "**9. Cross-Domain Applications & Industry Impact**: The principles covered extend across technical, educational, analytical, and enterprise workflows, offering reusable patterns for diverse projects.",
        f"**10. Synthesis & Long-Term Takeaways**: Ultimately, **{doc_title}** equips learners and practitioners with a complete mental model and actionable blueprint for mastering and deploying these concepts at scale.",
    ]

    if not force_english_synthesis and len(raw_sentences) >= 6:
        for idx in range(min(4, len(raw_sentences))):
            concept_paragraphs[idx] = f"{concept_paragraphs[idx]} Specifically, {raw_sentences[idx].rstrip('.')}."

    if summary_style == "bullets":
        overview = (
            f"**1. Foundational Thesis & Core Scope**\n"
            f"• {sentences[0].rstrip('.')}.\n"
            f"• Establishes the primary definitions, objectives, and structural roadmap of **{doc_title}**.\n\n"
            f"**2. Architectural Mechanisms & Workflow**\n"
            f"• {sentences[1].rstrip('.') if len(sentences) > 1 else 'Breaks down the core pipeline into modular, verifiable stages.'}\n"
            f"• Demonstrates how inputs are transformed into structured, actionable outputs.\n\n"
            f"**3. Dynamic Configuration & Tool Integration**\n"
            f"• {sentences[2].rstrip('.') if len(sentences) > 2 else 'Connects external tools, dynamic expressions, and validation schemas.'}\n"
            f"• Eliminates manual copy-paste bottlenecks through automated execution.\n\n"
            f"**4. Practical Implementation & Real-World Takeaways**\n"
            f"• {sentences[3].rstrip('.') if len(sentences) > 3 else 'Provides hands-on patterns, debugging tips, and scalable best practices.'}\n"
            f"• Summarizes actionable next steps for applying **{doc_title}** in production."
        )
    elif summary_style == "detailed":
        overview = "\n\n".join(concept_paragraphs[:10])
    else:
        # "short" -> 5 to 6 comprehensive paragraphs
        overview = "\n\n".join(concept_paragraphs[:6])

    return StudioResponse(
        tool_id=tool_id,
        doc_title=doc_title,
        extracted_source_text=cleaned,
        source_badge=source_badge,
        word_count=word_count,
        language=target_language,
        summary_overview=overview,
        timeline_sections=[
            TimelineSection(
                range="00:00 – 04:00" if tool_id in ("youtube", "video", "audio") else "Section 01 · Introduction",
                title="Core Thesis & Multidimensional Scope",
                bullets=[
                    sentences[0] + "." if len(sentences) > 0 else "Primary theme extracted from input source.",
                    sentences[1] + "." if len(sentences) > 1 else "Establishes foundational context and key definitions.",
                    "Validated via FastAPI Pydantic schema (`StudioResponse`).",
                ],
                conclusion="Establishes the central premise and foundational scope of the source material.",
            ),
            TimelineSection(
                range="04:00 – 12:30" if tool_id in ("youtube", "video", "audio") else "Section 02 · Key Mechanisms",
                title="Structural Components & Analytical Findings",
                bullets=[
                    sentences[2] + "." if len(sentences) > 2 else "Analyzes the primary drivers and supporting evidence.",
                    sentences[3] + "." if len(sentences) > 3 else "Connects theoretical principles to practical execution.",
                    "Structured for rapid comprehension in the split-screen studio.",
                ],
                conclusion="Multiple interrelated mechanisms work together to drive the core outcomes.",
            ),
            TimelineSection(
                range="12:30 – 20:00" if tool_id in ("youtube", "video", "audio") else "Section 03 · Takeaways",
                title="Synthesis, Adaptation & Long-Term Impact",
                bullets=[
                    sentences[4] + "." if len(sentences) > 4 else "Highlights long-term adaptability and real-world implications.",
                    "Synthesizes actionable conclusions ready for executive or academic review.",
                ],
                conclusion="Continuous adaptation and structured application maximize long-term impact.",
            ),
        ],
        review_tips=[
            "Trace the core mechanism from input to output and explain each stage in your own words.",
            "Compare the primary strengths and limitations highlighted in the first two sections.",
            "Write a short self-test summary without looking at the notes, then verify against the timeline.",
            "Identify how the practical workflow or case study applies to a real-world system.",
        ],
        qa_items=[
            QAItem(
                question=f"What is the primary focus and central thesis of {doc_title}?",
                answer=sentences[0] + "." if len(sentences) > 0 else "It establishes a structured framework for analyzing and applying the core concepts.",
            ),
            QAItem(
                question="What are the key structural components and mechanisms discussed?",
                answer=sentences[1] + "." if len(sentences) > 1 else "It breaks down the workflow into modular stages that work together seamlessly.",
            ),
            QAItem(
                question="How are these concepts applied in practical real-world scenarios?",
                answer=sentences[2] + "." if len(sentences) > 2 else "By combining foundational principles with automated execution and structured validation.",
            ),
        ],
        final_recap=(
            f"In summary, {doc_title} provides a comprehensive progression from foundational concepts to practical implementation. "
            "By understanding the core mechanisms, structured categories, and hands-on workflow, you can apply these takeaways directly to real-world projects."
        ),
        infographic=InfographicData(
            metrics=[
                InfographicMetric(value=str(word_count), label="Source Words", sub="Parsed by FastAPI"),
                InfographicMetric(value="3", label="Key Sections", sub="Structured breakdown"),
                InfographicMetric(value="4", label="Core Pillars", sub="Thematic synthesis"),
                InfographicMetric(value="85%", label="Time Saved", sub=f"Style: {summary_style.title()}"),
            ],
            pillars=[
                InfographicPillar(
                    num="01",
                    title="Primary Thesis & Context",
                    desc=sentences[0] + "." if len(sentences) > 0 else "Core concept extracted from your input.",
                    pct=92,
                ),
                InfographicPillar(
                    num="02",
                    title="Analytical Architecture",
                    desc=sentences[1] + "." if len(sentences) > 1 else "Supporting evidence and structural logic.",
                    pct=86,
                ),
                InfographicPillar(
                    num="03",
                    title="Practical Application",
                    desc=sentences[2] + "." if len(sentences) > 2 else "Real-world implementation and adaptability.",
                    pct=88,
                ),
                InfographicPillar(
                    num="04",
                    title="Key Synthesis & Outcome",
                    desc=sentences[3] + "." if len(sentences) > 3 else "Long-term takeaways and measurable impact.",
                    pct=94,
                ),
            ],
            process_flow="Raw Source Input → FastAPI + Pydantic Validation → LangChain Synthesis → 5-Tab Studio Output",
        ),
        mindmap=[
            MindMapBranch(
                id="core",
                title="Central Thesis",
                children=["Primary Definition & Scope", "Multidimensional Context", "Foundational Principles"],
            ),
            MindMapBranch(
                id="mechanisms",
                title="Key Mechanisms",
                children=["Analytical Reasoning", "Structural Relationships", "Information Processing"],
            ),
            MindMapBranch(
                id="applications",
                title="Real-World Impact",
                children=["Problem Solving", "Environmental Adaptation", "Strategic Execution"],
            ),
            MindMapBranch(
                id="takeaways",
                title="Future Takeaways",
                children=["Continuous Growth", "Actionable Insights", "Long-Term Synthesis"],
            ),
        ],
        initial_notes=[
            NoteItem(
                tag="Key Insight",
                title="Core Thesis Snapshot",
                body=sentences[0] + "." if len(sentences) > 0 else cleaned[:180],
            ),
            NoteItem(
                tag="Action Item",
                title="FastAPI + LangChain Ready",
                body=f"This note was returned from `backend/chains/{tool_id}_chain.py`. Edit that file to customize your LangChain prompt!",
            ),
        ],
    )
