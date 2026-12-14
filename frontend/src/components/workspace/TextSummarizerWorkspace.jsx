import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FileText,
  Sparkles,
  Trash2,
  ClipboardPaste,
  Globe,
} from "lucide-react";
import { LANGUAGES } from "./CalmWorkspace";

const SAMPLE_ESSAYS = [
  {
    title: "Human Intelligence",
    text: `# Human Intelligence: A Comprehensive Exploration

Human intelligence is one of the most fascinating, complex, and influential characteristics of the human species, representing the remarkable ability of individuals to acquire knowledge, understand information, reason logically, solve problems, adapt to changing environments, learn from experience, recognize patterns, communicate ideas, make decisions, imagine possibilities, and create solutions to challenges that have never been encountered before. It is not simply the ability to memorize facts, perform mathematical calculations, obtain high academic scores, or demonstrate exceptional performance in standardized examinations; rather, human intelligence is a broad and multidimensional phenomenon that encompasses cognitive abilities, emotional understanding, social awareness, creativity, practical judgment, linguistic capabilities, self-reflection, and the capacity to understand relationships between different aspects of the world.

Throughout human history, intelligence has played a fundamental role in the survival, development, and advancement of civilizations, allowing early humans to recognize environmental threats, identify food sources, develop tools, cooperate within groups, communicate through increasingly sophisticated languages, and gradually establish communities that evolved into complex societies. Unlike many other characteristics that influence human behavior, intelligence is particularly significant because it enables individuals not only to respond to existing circumstances but also to anticipate future situations, evaluate alternative possibilities, and deliberately modify their surroundings to achieve particular objectives.

The development of human intelligence is closely associated with the evolution of the human brain, particularly the cerebral cortex and its interconnected neural networks, which support higher cognitive functions such as planning, reasoning, memory, language processing, abstract thinking, and executive control. The human brain contains billions of neurons connected through an extraordinarily complex network of synapses, allowing information to travel through electrical and chemical signals that form the biological foundation of perception, thought, learning, and decision-making.

These neural connections are not completely fixed at birth; instead, they continuously change in response to experiences, education, environmental conditions, practice, and interactions with other people, a characteristic known as neuroplasticity. Neuroplasticity demonstrates that the human brain possesses an impressive ability to reorganize itself, strengthen important pathways, and build new cognitive capabilities across every stage of life.`,
  },
  {
    title: "AI in Enterprise",
    text: `Artificial intelligence is fundamentally reshaping how knowledge workers digest, synthesize, and act upon vast volumes of information. Across enterprise organizations, academic institutions, and modern media companies, the primary operational bottleneck is no longer access to information—it is cognitive bandwidth.

Every day, professionals spend an estimated 2.8 hours reading through lengthy quarterly financial earnings, technical specifications, legal contracts, research whitepapers, and slide decks. Modern multi-format language models trained on hierarchical document parsing enable readers to invert this workflow. Rather than consuming hundreds of pages linearly, readers can extract core theses, quantifiable metrics, and actionable decisions within seconds.

Key results from early deployments indicate a 73% reduction in research review time, an 89% retention rate of critical quantitative findings, and an immediate operational advantage for cross-functional teams navigating high-velocity decision cycles.`,
  },
];

const LENGTH_OPTIONS = [
  { id: "short", label: "Short", words: "100–150 words", desc: "Quick brief" },
  { id: "detailed", label: "Detailed", words: "500–700 words", desc: "In-depth analysis" },
  { id: "bullets", label: "Bullet points", words: "Key points", desc: "Executive takeaways" },
];

export const TextSummarizerWorkspace = () => {
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [summaryLength, setSummaryLength] = useState("short");
  const [translateEnabled, setTranslateEnabled] = useState(false);
  const [targetLanguage, setTargetLanguage] = useState("es");
  const [isProcessing, setIsProcessing] = useState(false);

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const chars = text.length;
  const estimatedReadMins = Math.max(1, Math.ceil(words / 220));

  const selectedLangObj = LANGUAGES.find((l) => l.code === targetLanguage) || LANGUAGES[1];

  const handlePasteClipboard = async () => {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip) setText(clip);
    } catch {
      setText(SAMPLE_ESSAYS[0].text);
    }
  };

  const handleLoadSample = (sample) => {
    setText(sample.text);
  };

  const handleClear = () => {
    setText("");
  };

  const handleSummarize = () => {
    const finalInput = text.trim() || SAMPLE_ESSAYS[0].text;
    setIsProcessing(true);

    const payload = {
      toolId: "text",
      slug: "ai-text-summarizer",
      inputText: finalInput,
      summaryLength,
      translateEnabled,
      targetLanguage,
    };

    try {
      sessionStorage.setItem("summora_studio_ai-text-summarizer", JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }

    setTimeout(() => {
      setIsProcessing(false);
      navigate("/tools/ai-text-summarizer/summary", { state: payload });
    }, 450);
  };

  return (
    <section
      id="text-workspace"
      className="mx-auto max-w-5xl px-4 sm:px-8 py-12"
      data-testid="text-summarizer-workspace"
    >
      {/* Studio Card Container */}
      <div className="relative overflow-hidden rounded-[32px] border border-slate-300 bg-white p-6 shadow-[0_30px_70px_-25px_rgba(15,23,42,0.14)] sm:p-10">
        {/* Banner Header */}
        <div className="mb-8 rounded-[24px] border border-slate-200/80 bg-[#F7F5EE] p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-indigo-600 flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5" /> AI TEXT SUMMARIZER · DEDICATED WORKSPACE
              </p>
              <h2 className="mt-2.5 font-serif text-3xl sm:text-4xl text-ink font-normal leading-[1.08]">
                Condense any text into structured clarity.
              </h2>
              <p className="mt-2 text-sm text-slate-600 max-w-xl">
                Paste reports, articles, research papers, or notes. Opens a split-screen workspace with Summary, Infographic, MindMap, Notes & AI Chat.
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50 px-3.5 py-1.5 font-mono text-xs font-semibold text-emerald-700 shadow-xs">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              ENGINE ACTIVE
            </div>
          </div>
        </div>

        {/* Text Input Container with Toolbar */}
        <div className="relative rounded-2xl border border-slate-300 bg-white p-4 sm:p-5 shadow-xs transition-colors focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/10 hover:border-slate-400">
          {/* Top Quick Action Toolbar */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 text-xs">
            <div className="flex items-center gap-3 text-slate-500 font-mono">
              <span className="font-semibold text-ink">{words} words</span>
              <span>·</span>
              <span>{chars} characters</span>
              {words > 0 && (
                <>
                  <span>·</span>
                  <span className="text-indigo-600 font-medium">
                    ~{estimatedReadMins} min read
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePasteClipboard}
                data-testid="text-paste-button"
                className="flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-600 hover:border-indigo-300 hover:text-indigo-600 transition-colors"
                title="Paste from clipboard"
              >
                <ClipboardPaste className="h-3 w-3" />
                <span>Paste</span>
              </button>

              <div className="hidden sm:flex items-center gap-1">
                {SAMPLE_ESSAYS.map((s, i) => (
                  <button
                    key={s.title}
                    type="button"
                    onClick={() => handleLoadSample(s)}
                    data-testid={`load-sample-${i}`}
                    className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-600 hover:border-indigo-300 hover:text-indigo-600 transition-colors"
                  >
                    Sample {i + 1}: {s.title}
                  </button>
                ))}
              </div>

              {text && (
                <button
                  type="button"
                  onClick={handleClear}
                  data-testid="text-clear-button"
                  className="flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-500 hover:border-rose-300 hover:text-rose-600 transition-colors"
                  title="Clear text"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </div>

          {/* Text Area */}
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste your document, notes, article, essay, or research paper here (up to 50,000 words)..."
            rows={8}
            data-testid="text-summarizer-textarea"
            className="w-full resize-y bg-transparent font-body text-sm sm:text-base leading-relaxed text-ink placeholder:text-slate-400 focus:outline-none min-h-[180px]"
          />
        </div>

        {/* Configuration Bar: Summary Style & Translation */}
        <div className="mt-6 space-y-4">
          {/* Summary Style Selection */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="font-body text-sm font-semibold text-slate-700">
              Summary style
            </span>

            <div
              className="flex flex-wrap rounded-full bg-slate-100 p-1 border border-slate-200/70"
              role="group"
            >
              {LENGTH_OPTIONS.map((opt) => {
                const isSelected = summaryLength === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSummaryLength(opt.id)}
                    data-testid={`text-style-${opt.id}`}
                    className={`relative rounded-full px-3.5 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold transition-all ${
                      isSelected
                        ? "bg-white text-ink shadow-xs"
                        : "text-slate-600 hover:text-ink"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="active-text-style-pill"
                        className="absolute inset-0 rounded-full bg-white shadow-xs"
                        transition={{ duration: 0.3 }}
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
                data-testid="text-language-checkbox"
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 accent-indigo-600 cursor-pointer"
              />
              <span className="font-body text-sm font-semibold text-slate-700 group-hover:text-ink flex items-center gap-1.5 transition-colors">
                <Globe className="h-3.5 w-3.5 text-slate-500" /> Translate summary
              </span>
            </label>

            <div
              className={`flex items-center gap-2 transition-all duration-200 ${
                translateEnabled ? "opacity-100" : "opacity-40 pointer-events-none"
              }`}
            >
              <span className="font-mono text-xs text-slate-500 hidden sm:inline">
                Target:
              </span>
              <select
                value={targetLanguage}
                disabled={!translateEnabled}
                onChange={(e) => setTargetLanguage(e.target.value)}
                data-testid="text-language-select"
                className="rounded-full border border-slate-300 bg-white px-3.5 py-1.5 font-body text-xs sm:text-sm font-medium text-ink focus:border-indigo-500 focus:outline-none shadow-xs cursor-pointer hover:border-slate-400 transition-colors"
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

        {/* Action Button -> Directs to /tools/ai-text-summarizer/summary */}
        <button
          type="button"
          onClick={handleSummarize}
          disabled={isProcessing}
          data-testid="text-generate-button"
          className="group mt-6 relative w-full overflow-hidden rounded-2xl bg-indigo-600 py-4 px-6 text-center text-sm sm:text-base font-semibold text-white shadow-[0_14px_30px_-10px_rgba(79,70,229,0.5)] transition-all duration-300 hover:bg-indigo-700 active:scale-[0.99] disabled:opacity-75"
        >
          <span className="flex items-center justify-center gap-2">
            <Sparkles
              className={`h-4 w-4 transition-transform group-hover:rotate-12 ${
                isProcessing ? "animate-spin" : ""
              }`}
            />
            <span>
              {isProcessing
                ? "Opening AI Text Summarizer Studio..."
                : `Generate ${
                    summaryLength === "bullets"
                      ? "bullet points"
                      : `${summaryLength} summary`
                  }${
                    translateEnabled
                      ? ` in ${selectedLangObj.label.split(" ")[0]}`
                      : ""
                  }`}
            </span>
          </span>
        </button>

        {/* Footer info line */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 font-mono">
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Zero retention · Private by default
          </span>
          <span>Opens split-screen Summary, Infographic, MindMap, Notes & AI Chat</span>
        </div>
      </div>
    </section>
  );
};
