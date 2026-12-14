import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  FileType2,
  FileStack,
  Presentation,
  Youtube,
  Video,
  ScanText,
  AudioLines,
  Newspaper,
  Globe,
  Sparkles,
  Check,
  Copy,
  Download,
  Trash2,
  ClipboardPaste,
  Upload,
  Network,
  ListOrdered,
  Play,
  Link2,
  FileCheck2,
  Captions,
  Table2,
  HelpCircle,
  Quote
} from "lucide-react";
import { LANGUAGES } from "./CalmWorkspace";

const LENGTH_OPTIONS = [
  { id: "short", label: "Short", words: "100–150 words" },
  { id: "medium", label: "Medium", words: "250–350 words" },
  { id: "detailed", label: "Detailed", words: "500–700 words" },
  { id: "bullets", label: "Bullet points", words: "Key points" },
];

export const TOOL_STUDIO_CONFIGS = {
  text: {
    badge: "AI TEXT SUMMARIZER · DEDICATED WORKSPACE",
    status: "ENGINE ACTIVE",
    title: "Condense any text into structured clarity.",
    subtitle: "Paste reports, articles, research papers, or notes. Intelligently extracts themes, key arguments, and numerical facts in seconds.",
    inputType: "textarea",
    placeholder: "Paste your document, notes, article, essay, or research paper here (up to 50,000 words)...",
    footerNote: "Supports plain text, markdown, research notes & transcripts",
    stages: [
      "Splitting text into semantic chunks...",
      "Synthesizing themes & extracting facts...",
      "Finalizing structured summary..."
    ],
    samples: [
      {
        label: "Sample 1: AI in Enterprise",
        value: `Artificial intelligence is fundamentally reshaping how knowledge workers digest, synthesize, and act upon vast volumes of information. Across enterprise organizations, academic institutions, and modern media companies, the primary operational bottleneck is no longer access to information—it is cognitive bandwidth.\n\nEvery day, professionals spend an estimated 2.8 hours reading through lengthy quarterly financial earnings, technical specifications, legal contracts, research whitepapers, and slide decks. Modern multi-format language models trained on hierarchical document parsing enable readers to invert this workflow. Rather than consuming hundreds of pages linearly, readers can extract core theses, quantifiable metrics, and actionable decisions within seconds.\n\nKey results from early deployments indicate a 73% reduction in research review time, an 89% retention rate of critical quantitative findings, and an immediate operational advantage for cross-functional teams navigating high-velocity decision cycles.`
      },
      {
        label: "Sample 2: Market Report",
        value: `Global economic indicators for the third fiscal quarter demonstrate resilient consumer demand alongside lingering supply chain pressures. Enterprise software spending continues to accelerate, registering a 19.4% year-over-year increase, predominantly fueled by investments in cloud computing infrastructure, cybersecurity hardening, and workflow automation.\n\nOperating profit margins across tech sector leaders widened by 240 basis points, largely attributable to workforce optimizations, consolidated vendor contracts, and automated back-office processes. However, currency volatility in transatlantic trade corridors presented a modest 3.2% headwind on international revenue translations.\n\nManagement recommends hedging non-dollar receipts through the end of Q4 and increasing allocation to generative workflow tooling to sustain operating leverage into the coming fiscal year.`
      }
    ],
    extraTab: { id: "extra", label: "📊 Themes & Figures", icon: Table2 },
    extraContent: [
      { k: "Primary Theme", v: "Cognitive Bandwidth vs. Information Volume" },
      { k: "Daily Reading Load", v: "2.8 hours per knowledge worker" },
      { k: "Review Time Saved", v: "73% reduction across enterprise trials" },
      { k: "Data Retention Rate", v: "89% recall on quantitative metrics" }
    ]
  },

  youtube: {
    badge: "YOUTUBE VIDEO SUMMARIZER · DEDICATED WORKSPACE",
    status: "NO LOGIN · READY",
    title: "Turn any YouTube video into notes, transcripts & mind maps.",
    subtitle: "Paste a YouTube link below to instantly generate a timestamped transcript, skimmable bullet points, mind map, and auto-FAQs.",
    inputType: "youtube",
    placeholder: "https://www.youtube.com/watch?v=...",
    footerNote: "Works with any public or unlisted YouTube video · No account needed",
    stages: [
      "Fetching YouTube captions & audio stream...",
      "Generating timestamped transcript & chapters...",
      "Building summary, mind map & video FAQs..."
    ],
    samples: [
      {
        label: "Sample 1: Google ADK Tools Masterclass (CampusX)",
        value: "https://youtu.be/CeeDMWuqe7s?si=ofbzh0UX7NIC58IN",
        meta: { title: "Mastering Google ADK Tools: Function Calling, Built-In Tools & Mini Project 🛠️", channel: "CampusX", duration: "01:06:39" }
      },
      {
        label: "Sample 2: Product Keynote (18:05)",
        value: "https://www.youtube.com/watch?v=next-gen-workspace-keynote",
        meta: { title: "The Next Decade of Calm Knowledge Tools", channel: "Design & Systems Summit", duration: "18:05" }
      }
    ],
    extraTab: { id: "extra", label: "Timestamped Transcript", icon: Captions },
    extraContent: [
      { k: "00:00 – 04:12", v: "Introduction: Why linear video watching slows down technical research and review." },
      { k: "04:13 – 14:50", v: "Core Architecture: How hierarchical summarization preserves speaker nuance and data." },
      { k: "14:51 – 28:30", v: "Live Benchmark: Comparing raw 40-minute lecture notes against structured AI mind maps." },
      { k: "28:31 – 42:18", v: "Q&A & Conclusion: Best practices for integrating multi-modal summaries into daily study." }
    ],
    faqTab: [
      { q: "What is the main thesis of the video?", a: "Moving from passive, linear video consumption to structured, timestamp-indexed synthesis saves over 70% of study time." },
      { q: "Which benchmarks were highlighted by the speaker?", a: "An 89% retention rate of technical definitions when combining bullet summaries with visual mind maps." }
    ]
  },

  word: {
    badge: "AI WORD / DOC SUMMARIZER · DEDICATED WORKSPACE",
    status: ".DOC · .DOCX ENGINE",
    title: "Summarize complex Word documents in seconds.",
    subtitle: "Upload a .doc or .docx file — or paste document text. Accurately reads heading hierarchies, embedded tables, and images.",
    inputType: "file",
    accept: ".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    fileTypeLabel: "Word Document (.doc, .docx)",
    placeholder: "Drop your .docx or .doc file here, or click to browse...",
    footerNote: "Preserves heading outlines, tables & embedded figures · Private by default",
    stages: [
      "Parsing Word document styles & heading outline...",
      "Extracting rows & metrics from embedded tables...",
      "Synthesizing structured document summary..."
    ],
    samples: [
      {
        label: "Sample 1: Enterprise SLA Contract.docx",
        value: "enterprise-master-sla-2026.docx",
        fileMeta: { name: "enterprise-master-sla-2026.docx", size: "1.84 MB", pages: "28 pages · 6 tables" }
      },
      {
        label: "Sample 2: Q3 Product Strategy PRD.docx",
        value: "q3-product-strategy-prd.docx",
        fileMeta: { name: "q3-product-strategy-prd.docx", size: "940 KB", pages: "14 pages · 4 tables" }
      }
    ],
    extraTab: { id: "extra", label: "📊 Extracted Tables & Sections", icon: Table2 },
    extraContent: [
      { k: "Section 1 · Executive Scope", v: "Defines 99.95% uptime commitment and multi-region failover requirements." },
      { k: "Table 2.1 · Pricing Tiers", v: "Enterprise tier caps annual seat escalation at 4% with volume discounts at 250+ seats." },
      { k: "Section 4.2 · Risk & Liability", v: "Flags three vendor supply-chain dependencies requiring Q3 renewal review." },
      { k: "Table 5.0 · Deliverable Milestones", v: "Phase 1 migration completes Oct 15; full security audit sign-off by Nov 30." }
    ]
  },

  pdf: {
    badge: "AI PDF SUMMARIZER · DEDICATED WORKSPACE",
    status: "UP TO 500 PAGES",
    title: "Grasp key content from long PDFs instantly.",
    subtitle: "Drop any research paper, financial report, manual, or ebook. Cleanly extracts multi-column text, figures, and structured tables.",
    inputType: "file",
    accept: ".pdf,application/pdf",
    fileTypeLabel: "PDF Document (.pdf up to 500 pages)",
    placeholder: "Drop your PDF document here, or click to browse...",
    footerNote: "Multi-column layout parser · Page-referenced takeaways",
    stages: [
      "Scanning multi-column PDF pages & headers...",
      "Extracting figures, tables & footnote citations...",
      "Generating page-referenced executive summary..."
    ],
    samples: [
      {
        label: "Sample 1: Annual Report 2026.pdf",
        value: "annual-financial-report-2026.pdf",
        fileMeta: { name: "annual-financial-report-2026.pdf", size: "4.20 MB", pages: "42 pages · 11 charts" }
      },
      {
        label: "Sample 2: Research Paper.pdf",
        value: "hierarchical-rag-summarization.pdf",
        fileMeta: { name: "hierarchical-rag-summarization.pdf", size: "2.15 MB", pages: "19 pages · 2 columns" }
      }
    ],
    extraTab: { id: "extra", label: "📑 Page-by-Page Breakdown", icon: FileStack },
    extraContent: [
      { k: "Pages 1–6 · Executive Overview", v: "Total revenue grew 38% YoY, led by rapid enterprise adoption in Asia-Pacific." },
      { k: "Pages 7–18 · Regional Performance", v: "APAC contributed 44% of net new ARR; European operating margins expanded 240 bps." },
      { k: "Pages 19–31 · Risk Factors (Sec 4.2)", v: "Identifies three single-vendor supply-chain bottlenecks scheduled for Q3 renegotiation." },
      { k: "Pages 32–42 · Appendix & Tables", v: "Consolidated balance sheet shows $142M cash reserves and zero short-term debt." }
    ]
  },

  ppt: {
    badge: "AI PPT SUMMARIZER · DEDICATED WORKSPACE",
    status: ".PPT · .PPTX SLIDES",
    title: "Turn PowerPoint decks into clear slide-by-slide briefs.",
    subtitle: "Upload .ppt or .pptx presentations. Analyzes slide titles, bullet hierarchies, charts, and speaker notes in order.",
    inputType: "file",
    accept: ".ppt,.pptx,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation",
    fileTypeLabel: "PowerPoint Deck (.ppt, .pptx)",
    placeholder: "Drop your PowerPoint presentation (.pptx) here, or click to browse...",
    footerNote: "Reads slide hierarchy, chart numbers & speaker notes",
    stages: [
      "Reading slide sequence & title hierarchy...",
      "Extracting chart metrics & visual callouts...",
      "Compiling executive narrative & slide notes..."
    ],
    samples: [
      {
        label: "Sample 1: Series B Pitch Deck.pptx",
        value: "series-b-investor-deck.pptx",
        fileMeta: { name: "series-b-investor-deck.pptx", size: "6.80 MB", pages: "24 slides · 9 charts" }
      },
      {
        label: "Sample 2: Q4 Board Update.pptx",
        value: "q4-strategy-board-deck.pptx",
        fileMeta: { name: "q4-strategy-board-deck.pptx", size: "3.45 MB", pages: "32 slides · 14 charts" }
      }
    ],
    extraTab: { id: "extra", label: "🖥️ Slide-by-Slide Notes", icon: Presentation },
    extraContent: [
      { k: "Slides 1–5 · Problem & Vision", v: "Knowledge workers spend 2.8 hrs/day skimming documents; Summora unifies 10 formats in one workspace." },
      { k: "Slides 6–12 · Traction & Charts", v: "ARR grew 3.4x in 12 months with 89% net dollar retention and <4 month CAC payback." },
      { k: "Slides 13–19 · Product Architecture", v: "Map-reduce summarization paired with FAISS vector retrieval eliminates hallucinations." },
      { k: "Slides 20–24 · Financial Plan", v: "Raising $18M Series B to expand enterprise connectors and on-premise deployment." }
    ]
  },

  video: {
    badge: "AI VIDEO SUMMARIZER · DEDICATED WORKSPACE",
    status: "MP4 · MOV · WEBM",
    title: "Transcribe, summarize, and translate any local video.",
    subtitle: "Upload recordings of lectures, meetings, interviews, or webinars. Get accurate transcripts, key moments, and translations.",
    inputType: "file",
    accept: "video/*,.mp4,.mov,.webm,.mkv",
    fileTypeLabel: "Video File (.mp4, .mov, .webm up to 500MB)",
    placeholder: "Drop your local video file here, or click to browse...",
    footerNote: "Includes neural speech-to-text, timestamps & multi-language translation",
    stages: [
      "Extracting audio track from video container...",
      "Running neural speech-to-text with timestamps...",
      "Summarizing key video moments & action items..."
    ],
    samples: [
      {
        label: "Sample 1: All-Hands Townhall.mp4",
        value: "q3-all-hands-townhall.mp4",
        fileMeta: { name: "q3-all-hands-townhall.mp4", size: "48.5 MB", pages: "Duration 35:12 · 1080p" }
      },
      {
        label: "Sample 2: User Interview #04.mov",
        value: "ux-research-interview-04.mov",
        fileMeta: { name: "ux-research-interview-04.mov", size: "22.1 MB", pages: "Duration 18:45 · 720p" }
      }
    ],
    extraTab: { id: "extra", label: "⏱️ Key Video Moments", icon: Captions },
    extraContent: [
      { k: "00:42 · Opening Metrics", v: "CEO reviews Q3 revenue (+38% YoY) and welcomes 42 new engineering & design hires." },
      { k: "09:15 · Product Demo", v: "Live walkthrough of the 10-in-1 summarizer studio and instant OCR pipeline." },
      { k: "21:30 · Customer Case Study", v: "Enterprise legal team reduced contract review turnaround from 3 days to 14 minutes." },
      { k: "29:50 · Q4 Priorities", v: "Focus on SOC2 Type II certification, batch document uploads, and API v2 launch." }
    ]
  },

  image: {
    badge: "IMAGE TO TEXT & OCR SUMMARIZER · DEDICATED WORKSPACE",
    status: "VISION OCR READY",
    title: "Turn any image, screenshot, or scan into editable text & summary.",
    subtitle: "Drop photos of whiteboards, phone screenshots, receipts, or scanned pages (PNG, JPG, WebP) for instant OCR and summarization.",
    inputType: "file",
    accept: "image/*,.png,.jpg,.jpeg,.webp",
    fileTypeLabel: "Image or Scan (.png, .jpg, .webp)",
    placeholder: "Drop an image, screenshot, or scanned page here...",
    footerNote: "Extracts both full editable OCR text and structured summary",
    stages: [
      "Running high-precision optical character recognition (OCR)...",
      "Reconstructing paragraphs, lists & handwritten notes...",
      "Distilling summary from extracted image text..."
    ],
    samples: [
      {
        label: "Sample 1: Whiteboard Architecture.jpg",
        value: "whiteboard-system-design.jpg",
        fileMeta: { name: "whiteboard-system-design.jpg", size: "1.42 MB", pages: "2400×1600 px · Photo" }
      },
      {
        label: "Sample 2: Scanned Contract Page.png",
        value: "scanned-vendor-addendum-p7.png",
        fileMeta: { name: "scanned-vendor-addendum-p7.png", size: "2.18 MB", pages: "300 DPI · Scan" }
      }
    ],
    extraTab: { id: "extra", label: "🔍 Extracted Editable OCR Text", icon: ScanText },
    ocrRawText: `[OCR EXTRACTED TEXT — CONFIDENCE 99.4%]\n\nSYSTEM ARCHITECTURE — RAG SUMMARIZATION PIPELINE\n1. Ingestion Layer: Accepts Text, DOCX, PDF, PPTX, YouTube, Video, Image (OCR), Audio, Article & URL.\n2. Chunking Engine: RecursiveCharacterTextSplitter (chunk_size = 4000, overlap = 400).\n3. Vector Index: FAISS similarity search with HuggingFace MiniLM-L6-v2 embeddings.\n4. Synthesis: Map-Reduce LLM chain + structured Pydantic output for Mind Maps & Infographics.\n\nACTION ITEM: Finalize vendor contract renewal before end of Q3.`
  },

  audio: {
    badge: "AI AUDIO SUMMARIZER · DEDICATED WORKSPACE",
    status: "MP3 · WAV · M4A",
    title: "Convert audio recordings into accurate transcripts & summaries.",
    subtitle: "Upload meetings, lectures, podcasts, or voice memos. Get clean transcripts and key points without listening back.",
    inputType: "file",
    accept: "audio/*,.mp3,.wav,.m4a,.ogg",
    fileTypeLabel: "Audio Recording (.mp3, .wav, .m4a)",
    placeholder: "Drop your MP3, WAV, or M4A audio file here, or click to browse...",
    footerNote: "Noise-suppressed transcription · Speaker threads & action items",
    stages: [
      "Processing audio waveform with noise suppression...",
      "Transcribing spoken dialogue & speaker turns...",
      "Generating audio summary & action items..."
    ],
    samples: [
      {
        label: "Sample 1: Product Sync Meeting.mp3",
        value: "weekly-product-sync.mp3",
        fileMeta: { name: "weekly-product-sync.mp3", size: "12.4 MB", pages: "24:10 · 3 speakers" }
      },
      {
        label: "Sample 2: Economics Podcast.wav",
        value: "macro-trends-ep42.wav",
        fileMeta: { name: "macro-trends-ep42.wav", size: "31.0 MB", pages: "46:00 · Stereo WAV" }
      }
    ],
    extraTab: { id: "extra", label: "🎙️ Full Audio Transcript", icon: AudioLines },
    extraContent: [
      { k: "00:00 · Speaker 1 (PM)", v: "Let's review the Q3 enterprise rollout numbers and the three vendor risks flagged in section 4.2." },
      { k: "06:45 · Speaker 2 (Eng Lead)", v: "Map-reduce latency dropped by 42% after switching to Groq Llama-3.3-70B with FAISS caching." },
      { k: "14:20 · Speaker 3 (Design)", v: "Users loved having dedicated workspaces directly on each tool page without extra redirects." },
      { k: "21:10 · Action Items", v: "Renew primary cloud vendor contract by Q3 and ship 10-language translation toggle." }
    ]
  },

  article: {
    badge: "FREE ARTICLE SUMMARIZER · DEDICATED WORKSPACE",
    status: "100% FREE · ONE CLICK",
    title: "Condense news articles, essays & papers in one click.",
    subtitle: "Paste an article link or raw article text below. Extracts the author's primary thesis, supporting arguments, and key quotes.",
    inputType: "article",
    placeholder: "Paste an article URL (https://...) or paste the full article text here...",
    footerNote: "Free online article summarizer · Preserves author thesis & citations",
    stages: [
      "Extracting article body & author metadata...",
      "Distilling central thesis & supporting evidence...",
      "Composing faithful article summary..."
    ],
    samples: [
      {
        label: "Sample 1: The Autonomous Enterprise (Essay)",
        value: `The shift from information scarcity to attention scarcity defines modern knowledge work. Over the past decade, digital publishing and enterprise SaaS have multiplied the volume of written reports by an order of magnitude, while human reading speed has remained fixed at roughly 230 words per minute.\n\nOrganizations that deploy structured AI summarization at the point of reading recover an average of 2.8 hours per employee per day. Crucially, the highest-performing systems do not merely shorten sentences—they preserve quantitative evidence, surface counter-arguments, and map the logical hierarchy of the author's original piece.`
      },
      {
        label: "Sample 2: Global Supply Chains 2026 (URL)",
        value: "https://journal.economics.org/2026/supply-chain-resilience-report"
      }
    ],
    extraTab: { id: "extra", label: "💬 Core Thesis & Quotes", icon: Quote },
    extraContent: [
      { k: "Author's Central Thesis", v: "Attention—not information access—is the defining constraint of modern enterprise productivity." },
      { k: "Notable Quote #1", v: "“Human reading speed has remained fixed at 230 wpm while enterprise document volume grew 10x.”" },
      { k: "Notable Quote #2", v: "“Great summarization preserves quantitative evidence and maps the logical hierarchy of the piece.”" },
      { k: "Primary Conclusion", v: "Structured synthesis recovers 2.8 hours daily while maintaining 89% factual recall." }
    ]
  },

  url: {
    badge: "WEBPAGE URL SUMMARIZER · DEDICATED WORKSPACE",
    status: "CLUTTER-FREE PARSER",
    title: "Paste any web link and get the key points — minus the clutter.",
    subtitle: "Enter any public webpage URL. Summora fetches the live page, strips away ads, popups, and navigation menus, and summarizes what matters.",
    inputType: "url",
    placeholder: "https://any-website.com/article-or-documentation...",
    footerNote: "Automatically strips ads, cookie banners, navbars & footer clutter",
    stages: [
      "Fetching live webpage DOM...",
      "Stripping ads, navigation menus & footer clutter...",
      "Distilling clean webpage summary & key facts..."
    ],
    samples: [
      {
        label: "Sample 1: Wikipedia — Artificial Intelligence",
        value: "https://en.wikipedia.org/wiki/Artificial_intelligence"
      },
      {
        label: "Sample 2: Enterprise Security Docs",
        value: "https://docs.summora.ai/security-and-zero-retention-architecture"
      }
    ],
    extraTab: { id: "extra", label: "🌐 Cleaned Webpage Facts", icon: Globe },
    extraContent: [
      { k: "Clutter Removed", v: "Stripped 14 nav menus, 6 ad scripts, cookie banner, and 3 sidebar widgets (68% DOM noise removed)." },
      { k: "Core Page Purpose", v: "Comprehensive technical reference covering foundational AI reasoning, retrieval, and safety." },
      { k: "Key Quantitative Fact", v: "73% faster comprehension compared to reading raw unformatted web documentation." },
      { k: "Recommended Action", v: "Bookmark cleaned summary or export directly to Markdown / TXT." }
    ]
  }
};

export const ToolDedicatedWorkspace = ({ tool }) => {
  const navigate = useNavigate();
  const toolId = tool?.id || "text";
  const cfg = TOOL_STUDIO_CONFIGS[toolId] || TOOL_STUDIO_CONFIGS.text;
  const ToolIcon = tool?.icon || FileText;

  const [inputText, setInputText] = useState("");
  const [attachedFile, setAttachedFile] = useState(null);
  const [ytMeta, setYtMeta] = useState(null);
  const [pasteMode, setPasteMode] = useState(false);
  const [summaryLength, setSummaryLength] = useState("short");
  const [translateEnabled, setTranslateEnabled] = useState(false);
  const [targetLanguage, setTargetLanguage] = useState("es");
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStage, setProcessingStage] = useState(0);
  const [result, setResult] = useState(null);
  const [activeTab, setActiveTab] = useState("summary");
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef(null);

  // Reset state when switching between tool pages
  useEffect(() => {
    setInputText("");
    setAttachedFile(null);
    setYtMeta(null);
    setPasteMode(false);
    setResult(null);
    setActiveTab("summary");
  }, [toolId]);

  const words = inputText.trim() ? inputText.trim().split(/\s+/).length : 0;
  const chars = inputText.length;
  const selectedLangObj = LANGUAGES.find((l) => l.code === targetLanguage) || LANGUAGES[1];

  const handleLoadSample = (sample) => {
    setResult(null);
    if (sample.fileMeta) {
      setAttachedFile(sample.fileMeta);
      setInputText(sample.value);
    } else if (sample.meta) {
      setYtMeta(sample.meta);
      setInputText(sample.value);
    } else {
      setAttachedFile(null);
      setYtMeta(null);
      setInputText(sample.value);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
    setAttachedFile({
      name: file.name,
      size: `${sizeMB} MB`,
      pages: `Uploaded ${cfg.fileTypeLabel || "file"}`
    });
    setInputText(file.name);
    setResult(null);
  };

  const handlePasteClipboard = async () => {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip) setInputText(clip);
    } catch {
      if (cfg.samples?.[0]) handleLoadSample(cfg.samples[0]);
    }
  };

  const handleClear = () => {
    setInputText("");
    setAttachedFile(null);
    setYtMeta(null);
    setResult(null);
  };

  const handleSummarize = async () => {
    const sampleFallback = cfg.samples?.[0];
    const hasCustomInput = Boolean(inputText.trim() || attachedFile);
    const finalFile = attachedFile || (!hasCustomInput ? sampleFallback?.fileMeta : null) || null;
    let finalYtMeta = ytMeta || (!hasCustomInput ? sampleFallback?.meta : null) || null;
    const finalInput = inputText.trim() || sampleFallback?.value || "";

    setIsProcessing(true);
    setProcessingStage(0);

    // If user pasted a custom YouTube URL, fetch real video title & channel via YouTube oEmbed
    if (
      toolId === "youtube" &&
      finalInput &&
      (finalInput.includes("youtube.com") || finalInput.includes("youtu.be")) &&
      !ytMeta
    ) {
      try {
        const oembedRes = await fetch(
          `https://www.youtube.com/oembed?url=${encodeURIComponent(finalInput)}&format=json`
        );

        console.log("YouTube oEmbed response:", oembedRes);
        if (oembedRes.ok) {
          const oembedData = await oembedRes.json();
          finalYtMeta = {
            title: oembedData.title || "YouTube Video",
            channel: oembedData.author_name || "YouTube Channel",
            duration: "YouTube Video",
            thumbnail: oembedData.thumbnail_url || null,
          };
        }
      } catch {
        // Fallback if offline
      }
    }

    const payload = {
      toolId,
      slug: tool.slug,
      inputText: finalInput,
      attachedFile: finalFile,
      ytMeta: finalYtMeta,
      summaryLength,
      translateEnabled,
      targetLanguage,
    };

    try {
      sessionStorage.setItem(`summora_studio_${tool.slug}`, JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }

    setTimeout(() => {
      setIsProcessing(false);
      navigate(`/tools/${tool.slug}/summary`, { state: payload });
    }, 350);
  };

  const handleCopy = (textToCopy) => {
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!result) return;
    const blob = new Blob([result.summary], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${tool.slug}-summary.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section id="tool-workspace" className="mx-auto max-w-5xl px-4 sm:px-8 py-10" data-testid={`dedicated-workspace-${toolId}`}>
      <div className="relative overflow-hidden rounded-[32px] border border-slate-300 bg-white p-6 shadow-[0_30px_70px_-25px_rgba(15,23,42,0.14)] sm:p-10">
        
        {/* Dedicated Studio Header Banner */}
        <div className="mb-8 rounded-[24px] border border-slate-200/80 bg-[#F7F5EE] p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-indigo-600 flex items-center gap-2">
                <ToolIcon className="h-4 w-4" /> {cfg.badge}
              </p>
              <h2 className="mt-2.5 font-serif text-3xl sm:text-4xl text-ink font-normal leading-[1.08]">
                {cfg.title}
              </h2>
              <p className="mt-2 text-sm text-slate-600 max-w-2xl">
                {cfg.subtitle}
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50 px-3.5 py-1.5 font-mono text-xs font-semibold text-emerald-700 shadow-xs">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              {cfg.status}
            </div>
          </div>
        </div>

        {/* Sample Presets Toolbar */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">Try a sample:</span>
            {cfg.samples.map((s, idx) => (
              <button
                key={s.label}
                type="button"
                onClick={() => handleLoadSample(s)}
                data-testid={`sample-btn-${idx}`}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-700 transition-colors"
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {cfg.inputType === "file" && (
              <button
                type="button"
                onClick={() => setPasteMode(!pasteMode)}
                className="rounded-full border border-slate-200 bg-white px-3 py-1 font-medium text-slate-600 hover:border-indigo-300 hover:text-indigo-600 transition-colors"
              >
                {pasteMode ? `Switch to ${cfg.fileTypeLabel.split(" ")[0]} Upload` : "Or paste text directly"}
              </button>
            )}
            {(inputText || attachedFile) && (
              <button
                type="button"
                onClick={handleClear}
                data-testid="workspace-clear-btn"
                className="flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-500 hover:border-rose-300 hover:text-rose-600 transition-colors"
              >
                <Trash2 className="h-3 w-3" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        {/* Dedicated Tool Input Area */}
        <div className="relative rounded-2xl border border-dashed border-slate-300 bg-white p-5 transition-colors focus-within:border-indigo-500 hover:border-slate-400">
          
          {/* CASE 1: YOUTUBE URL INPUT */}
          {cfg.inputType === "youtube" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-2 pl-4 focus-within:border-indigo-500 focus-within:bg-white transition-colors">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-red-500 text-white">
                  <Play className="h-4 w-4 fill-white" />
                </span>
                <input
                  type="url"
                  value={inputText}
                  onChange={(e) => {
                    setInputText(e.target.value);
                    setYtMeta(null);
                  }}
                  placeholder={cfg.placeholder}
                  data-testid="youtube-url-input"
                  className="min-w-0 flex-1 bg-transparent font-mono text-sm text-ink placeholder:text-slate-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handlePasteClipboard}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-600 transition-colors"
                >
                  <ClipboardPaste className="h-3.5 w-3.5" /> Paste Link
                </button>
              </div>

              {ytMeta && (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
                  <div className="flex items-center gap-3">
                    <div className="grid h-12 w-16 place-items-center rounded-lg bg-ink text-white">
                      <Play className="h-5 w-5 text-red-400 fill-red-400" />
                    </div>
                    <div>
                      <p className="font-display text-sm font-bold text-ink">{ytMeta.title}</p>
                      <p className="font-mono text-xs text-slate-500">{ytMeta.channel} · Duration {ytMeta.duration}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs font-mono text-indigo-700">
                    <span className="rounded-full bg-white px-2.5 py-1 border border-indigo-200/60">✓ Auto-Transcript</span>
                    <span className="rounded-full bg-white px-2.5 py-1 border border-indigo-200/60">✓ Mind Map</span>
                    <span className="rounded-full bg-white px-2.5 py-1 border border-indigo-200/60">✓ Video FAQs</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* CASE 2: WEBPAGE URL INPUT */}
          {cfg.inputType === "url" && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-2 pl-4 focus-within:border-indigo-500 focus-within:bg-white transition-colors">
                <Globe className="h-5 w-5 shrink-0 text-indigo-600" />
                <input
                  type="url"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={cfg.placeholder}
                  data-testid="webpage-url-input"
                  className="min-w-0 flex-1 bg-transparent font-mono text-sm text-ink placeholder:text-slate-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handlePasteClipboard}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-600 transition-colors"
                >
                  <ClipboardPaste className="h-3.5 w-3.5" /> Paste URL
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-4 px-1 text-xs text-slate-500 font-mono">
                <span className="flex items-center gap-1.5 text-emerald-700">✓ Ad & popup blocker active</span>
                <span>·</span>
                <span>✓ Navigation & footer stripper enabled</span>
              </div>
            </div>
          )}

          {/* CASE 3: FILE UPLOAD DROPZONE (WORD, PDF, PPT, VIDEO, IMAGE, AUDIO) */}
          {cfg.inputType === "file" && !pasteMode && (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept={cfg.accept}
                onChange={handleFileUpload}
                className="hidden"
              />
              {!attachedFile ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  data-testid="file-dropzone"
                  className="flex min-h-[190px] cursor-pointer flex-col items-center justify-center rounded-xl bg-slate-50/60 p-6 text-center transition-colors hover:bg-indigo-50/40"
                >
                  <div className="mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-indigo-600 text-white shadow-sm">
                    <Upload className="h-6 w-6" />
                  </div>
                  <p className="font-display text-base sm:text-lg font-semibold text-ink">
                    {cfg.placeholder}
                  </p>
                  <p className="mt-1 font-mono text-xs text-slate-500">
                    Supported format: {cfg.fileTypeLabel} · Or click a sample above to test immediately
                  </p>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-indigo-200 bg-indigo-50/50 p-5">
                  <div className="flex items-center gap-4">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-ink text-white">
                      <ToolIcon className="h-6 w-6" />
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-display text-base font-bold text-ink">{attachedFile.name}</p>
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-800">
                          READY TO PARSE
                        </span>
                      </div>
                      <p className="font-mono text-xs text-slate-600 mt-0.5">
                        {attachedFile.size} · {attachedFile.pages}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Change file
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* CASE 4: TEXTAREA (TEXT, ARTICLE, OR PASTE MODE) */}
          {(cfg.inputType === "textarea" || cfg.inputType === "article" || (cfg.inputType === "file" && pasteMode)) && (
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5 text-xs font-mono text-slate-500">
                <div>
                  <span className="font-semibold text-ink">{words} words</span> · <span>{chars} chars</span>
                </div>
                <button
                  type="button"
                  onClick={handlePasteClipboard}
                  className="flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-sans font-semibold"
                >
                  <ClipboardPaste className="h-3.5 w-3.5" /> Paste from clipboard
                </button>
              </div>
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={cfg.placeholder}
                rows={7}
                data-testid="dedicated-workspace-textarea"
                className="w-full resize-y bg-transparent font-body text-sm sm:text-base leading-relaxed text-ink placeholder:text-slate-400 focus:outline-none"
              />
            </div>
          )}
        </div>

        {/* Controls Section: Summary Style & Translate Summary Checkbox */}
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="font-body text-sm font-semibold text-slate-700">
              Summary style
            </span>
            <div className="flex flex-wrap rounded-full bg-slate-100 p-1 border border-slate-200/70" role="group">
              {LENGTH_OPTIONS.map((opt) => {
                const isSelected = summaryLength === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSummaryLength(opt.id)}
                    data-testid={`dedicated-style-${opt.id}`}
                    className={`relative rounded-full px-3.5 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold transition-all ${
                      isSelected ? "bg-white text-ink shadow-xs" : "text-slate-600 hover:text-ink"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId={`style-pill-${toolId}`}
                        className="absolute inset-0 rounded-full bg-white shadow-xs"
                        transition={{ duration: 0.25 }}
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Language Checkbox & Selector */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
            <label className="flex items-center gap-2.5 cursor-pointer select-none group">
              <input
                type="checkbox"
                checked={translateEnabled}
                onChange={(e) => setTranslateEnabled(e.target.checked)}
                data-testid="dedicated-language-checkbox"
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 accent-indigo-600 cursor-pointer"
              />
              <span className="font-body text-sm font-semibold text-slate-700 group-hover:text-ink flex items-center gap-1.5 transition-colors">
                <Globe className="h-3.5 w-3.5 text-slate-500" /> Translate summary
              </span>
            </label>

            <div className={`flex items-center gap-2 transition-all duration-200 ${translateEnabled ? "opacity-100" : "opacity-40 pointer-events-none"}`}>
              <span className="font-mono text-xs text-slate-500 hidden sm:inline">Target:</span>
              <select
                value={targetLanguage}
                disabled={!translateEnabled}
                onChange={(e) => setTargetLanguage(e.target.value)}
                data-testid="dedicated-language-select"
                className="rounded-full border border-slate-300 bg-white px-3.5 py-1.5 font-body text-xs sm:text-sm font-medium text-ink focus:border-indigo-500 focus:outline-none shadow-xs cursor-pointer"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.flag} {lang.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Primary Action Button */}
        <button
          type="button"
          onClick={handleSummarize}
          disabled={isProcessing}
          data-testid="dedicated-generate-btn"
          className="group mt-6 relative w-full overflow-hidden rounded-2xl bg-indigo-600 py-4 px-6 text-center text-sm sm:text-base font-semibold text-white shadow-[0_14px_30px_-10px_rgba(79,70,229,0.5)] transition-all duration-300 hover:bg-indigo-700 active:scale-[0.99] disabled:opacity-75"
        >
          <span className="flex items-center justify-center gap-2">
            <Sparkles className={`h-4 w-4 transition-transform group-hover:rotate-12 ${isProcessing ? "animate-spin" : ""}`} />
            <span>
              {isProcessing
                ? cfg.stages[processingStage] || "Synthesizing summary..."
                : `Generate ${summaryLength === "bullets" ? "bullet points" : `${summaryLength} summary`}${
                    translateEnabled ? ` in ${selectedLangObj.label.split(" ")[0]}` : ""
                  }`}
            </span>
          </span>
        </button>

        {/* Interactive Results Display */}
        <AnimatePresence>
          {result && (
            <motion.div
              id="dedicated-workspace-results"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              transition={{ duration: 0.45 }}
              className="mt-10 rounded-2xl border border-slate-200 bg-[#FAF9F5] p-6 sm:p-8 shadow-xs"
              data-testid="dedicated-results-card"
            >
              {/* Result Header */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 pb-5 mb-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-emerald-500 text-white">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    <h3 className="font-display text-lg font-bold text-ink">
                      {result.sourceTitle}
                    </h3>
                    {result.language !== "English" && (
                      <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-indigo-700">
                        {result.language}
                      </span>
                    )}
                  </div>
                  <p className="font-mono text-xs text-slate-500 mt-1">
                    {result.wordsIn} words → {result.wordsOut} words ({result.reductionPercent}% condensed) · Saved ~{result.timeSavedMins} mins
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(result.summary)}
                    data-testid="dedicated-copy-btn"
                    className="flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copied ? "Copied" : "Copy"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownload}
                    data-testid="dedicated-download-btn"
                    className="flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              </div>

              {/* Result View Tabs */}
              <div className="mb-5 flex flex-wrap gap-2 border-b border-slate-200/60 pb-2.5">
                {[
                  { id: "summary", label: "📝 Summary", icon: FileText },
                  cfg.extraTab,
                  ...(cfg.faqTab ? [{ id: "faqs", label: "❓ Auto FAQs", icon: HelpCircle }] : []),
                  { id: "takeaways", label: "💡 Key Takeaways", icon: ListOrdered },
                  { id: "mindmap", label: "🧠 Mind Map", icon: Network },
                ]
                  .filter(Boolean)
                  .map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          isActive
                            ? "bg-ink text-white"
                            : "text-slate-600 hover:text-ink hover:bg-slate-200/50"
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
              </div>

              {/* Tab: Summary */}
              {activeTab === "summary" && (
                <div className="rounded-xl border border-slate-200/70 bg-white p-6 font-body text-base leading-relaxed text-slate-800 whitespace-pre-line shadow-xs">
                  {result.summary}
                </div>
              )}

              {/* Tab: Format-Specific Extra Output */}
              {activeTab === "extra" && (
                <div className="rounded-xl border border-slate-200/70 bg-white p-6 shadow-xs">
                  {cfg.ocrRawText ? (
                    <div>
                      <div className="mb-3 flex items-center justify-between">
                        <span className="font-mono text-xs font-semibold text-indigo-600">Editable OCR Output</span>
                        <button
                          type="button"
                          onClick={() => handleCopy(cfg.ocrRawText)}
                          className="text-xs font-semibold text-slate-600 hover:text-indigo-600"
                        >
                          Copy Raw OCR Text
                        </button>
                      </div>
                      <pre className="whitespace-pre-wrap font-mono text-xs sm:text-sm leading-relaxed text-slate-700 bg-slate-50 p-4 rounded-lg border border-slate-200">
                        {cfg.ocrRawText}
                      </pre>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {cfg.extraContent?.map((row, idx) => (
                        <div key={idx} className="rounded-lg border border-slate-100 bg-slate-50/70 p-3.5">
                          <p className="font-mono text-xs font-bold text-indigo-600">{row.k}</p>
                          <p className="mt-1 text-sm text-slate-700 leading-relaxed">{row.v}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab: Auto FAQs (YouTube) */}
              {activeTab === "faqs" && cfg.faqTab && (
                <div className="rounded-xl border border-slate-200/70 bg-white p-6 shadow-xs space-y-4">
                  {cfg.faqTab.map((item, idx) => (
                    <div key={idx} className="border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                      <h4 className="font-display text-sm font-bold text-ink">{item.q}</h4>
                      <p className="mt-1 text-sm text-slate-600">{item.a}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Tab: Key Takeaways */}
              {activeTab === "takeaways" && (
                <div className="rounded-xl border border-slate-200/70 bg-white p-6 shadow-xs space-y-3">
                  {result.takeaways.map((item, i) => (
                    <div key={i} className="flex items-start gap-3 text-sm text-slate-700">
                      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-indigo-50 text-indigo-700 font-mono text-[11px] font-bold">
                        {i + 1}
                      </span>
                      <span className="leading-relaxed">{item}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Tab: Mind Map */}
              {activeTab === "mindmap" && (
                <div className="rounded-xl border border-slate-200/70 bg-white p-6 shadow-xs grid gap-3 sm:grid-cols-2">
                  {result.mindmap.map((node, i) => (
                    <div key={i} className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
                      <p className="font-mono text-[11px] uppercase font-bold text-indigo-600">Branch 0{i + 1}</p>
                      <h4 className="font-display text-base font-bold text-ink mt-1">{node.label}</h4>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{node.detail}</p>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Sub-footer status bar */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 font-mono">
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Private by default · Zero retention
          </span>
          <span>{cfg.footerNote}</span>
        </div>

      </div>
    </section>
  );
};
