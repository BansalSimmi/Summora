import { useState, useRef } from "react";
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
  Upload,
  ArrowRight,
  RotateCcw,
  ExternalLink,
  Layers,
  Clock,
  Share2
} from "lucide-react";

export const FORMATS = [
  { id: "text", label: "Text", icon: FileText, limit: "Text · up to 5,000 words", placeholder: "Paste the text you want to understand..." },
  { id: "docx", label: ".docx", icon: FileType2, limit: "Word document · .doc, .docx up to 25MB", placeholder: "Drop your Word document (.docx) here or click to browse..." },
  { id: "pdf", label: "PDF", icon: FileStack, limit: "PDF · up to 500 pages", placeholder: "Drop your PDF file here or click to browse..." },
  { id: "ppt", label: "PPT", icon: Presentation, limit: "PowerPoint · .pptx, .ppt up to 50MB", placeholder: "Drop your PowerPoint deck (.pptx) here..." },
  { id: "yt", label: "YT", icon: Youtube, limit: "YouTube · any public or unlisted video", placeholder: "Paste a YouTube link (e.g. https://www.youtube.com/watch?v=...)" },
  { id: "video", label: "Video", icon: Video, limit: "Video · MP4, MOV, WebM up to 500MB", placeholder: "Drop a video file here or paste a video URL..." },
  { id: "images", label: "Images", icon: ScanText, limit: "Images · PNG, JPG, WebP with OCR", placeholder: "Drop an image, screenshot or scanned page here..." },
  { id: "audio", label: "Audio", icon: AudioLines, limit: "Audio · MP3, WAV, M4A up to 200MB", placeholder: "Drop a lecture, podcast or meeting recording here..." },
  { id: "articles", label: "Articles", icon: Newspaper, limit: "Article · paste text or direct URL", placeholder: "Paste an article link or paste raw article text..." },
  { id: "web", label: "Web", icon: Globe, limit: "Web · any public article, docs or blog URL", placeholder: "Paste any webpage URL (e.g. https://example.com/article)..." },
];

export const OUTPUT_STYLES = [
  { id: "short", label: "Short", desc: "100-150 words" },
  { id: "detailed", label: "Detailed", desc: "Key themes & context" },
  { id: "bullets", label: "Bullet points", desc: "Executive takeaways" },
];

export const LANGUAGES = [
  { code: "en", label: "English", flag: "🇺🇸" },
  { code: "es", label: "Spanish (Español)", flag: "🇪🇸" },
  { code: "fr", label: "French (Français)", flag: "🇫🇷" },
  { code: "de", label: "German (Deutsch)", flag: "🇩🇪" },
  { code: "zh", label: "Chinese (中文)", flag: "🇨🇳" },
  { code: "ja", label: "Japanese (日本語)", flag: "🇯🇵" },
  { code: "hi", label: "Hindi (हिन्दी)", flag: "🇮🇳" },
  { code: "pt", label: "Portuguese (Português)", flag: "🇧🇷" },
  { code: "it", label: "Italian (Italiano)", flag: "🇮🇹" },
  { code: "ar", label: "Arabic (العربية)", flag: "🇸🇦" },
];

const TRANSLATIONS = {
  es: {
    short: "La inteligencia artificial está resolviendo el principal cuello de botella en el trabajo del conocimiento: el ancho de banda cognitivo. En lugar de pasar 2.8 horas al día leyendo informes y documentos extensos linealmente, los equipos ahora pueden extraer argumentos clave y datos cuantitativos en segundos. Las implementaciones iniciales muestran una reducción del 73% en el tiempo de revisión de investigaciones y una tasa de retención del 89% de hallazgos cuantitativos críticos.",
    bullets: "• Sobrecarga de Conocimiento: El obstáculo en la empresa moderna no es adquirir información, sino el ancho de banda cognitivo humano.\n• Síntesis con IA Multi-Formato: El análisis jerárquico permite extraer argumentos centrales y métricas clave sin lectura lineal.\n• Ganancias Medibles: Se registra una reducción del 73% en el tiempo de revisión y una retención del 89% en datos cuantitativos esenciales.\n• Aplicaciones de Alto Impacto: Se aceleran los ciclos de toma de decisiones estratégicas en finanzas, legal y tecnología.",
    points: [
      "El cuello de botella de la información pasó del acceso al ancho de banda cognitivo",
      "73% de reducción en el tiempo de revisión registrado en equipos empresariales",
      "89% de tasa de retención en cifras cuantitativas críticas y fechas clave",
      "Acelera ciclos de decisión estratégica de alta velocidad"
    ]
  },
  fr: {
    short: "L'intelligence artificielle résout le principal goulot d'étranglement du travail intellectuel : la bande passante cognitive. Plutôt que de passer 2,8 heures par jour à lire de longs rapports de manière linéaire, les équipes peuvent désormais extraire des arguments clés et des données chiffrées en quelques secondes. Les premiers déploiements montrent une réduction de 73% du temps d'examen et un taux de rétention de 89% des données critiques.",
    bullets: "• Surcharge cognitive : Le principal défi n'est plus l'accès à l'information, mais la capacité d'attention humaine.\n• Synthèse IA multi-formats : L'analyse hiérarchique extrait directement les conclusions clés et les données.\n• Résultats quantifiés : Réduction de 73% du temps de révision et 89% de rétention des données clés.\n• Accélération stratégique : Prises de décision accélérées pour les équipes techniques et financières.",
    points: [
      "Le goulot d'étranglement est passé de l'accès à l'information à la bande passante cognitive",
      "Réduction de 73% du temps d'examen mesuré au sein des équipes",
      "Taux de rétention de 89% des données quantitatives essentielles",
      "Accélération notable des cycles de décision stratégique"
    ]
  },
  de: {
    short: "Künstliche Intelligenz löst den primären Engpass in der Wissensarbeit: die kognitive Bandbreite. Anstatt täglich 2,8 Stunden damit zu verbringen, lange Berichte linear zu lesen, können Teams nun in Sekundenschnelle Kernaussagen und Daten extrahieren. Erste Implementierungen zeigen eine Reduzierung der Prüfungszeit um 73% und eine Beibehaltungsrate von 89% bei kritischen Daten.",
    bullets: "• Kognitive Entlastung: Der Engpass ist nicht der Informationszugang, sondern die menschliche Lesekapazität.\n• KI-Synthese: Schnelle Extraktion von Kernargumenten und Kennzahlen ohne lineares Lesen.\n• Messbare Erfolge: 73% Zeiteinsparung bei der Berichtsüberprüfung und 89% Merkfähigkeit wichtiger Zahlen.\n• Höhere Entscheidungsgeschwindigkeit: Schnellere Zyklen in Finanzen, Recht und Forschung.",
    points: [
      "Engpass hat sich vom Informationszugang zur kognitiven Bandbreite verlagert",
      "73% Zeitersparnis bei der Dokumentenüberprüfung",
      "89% Beibehaltungsrate kritischer Kennzahlen",
      "Beschleunigt strategische Entscheidungsprozesse maßgeblich"
    ]
  },
  hi: {
    short: "आर्टिफिशियल इंटेलिजेंस ज्ञान कार्य में प्राथमिक बाधा को हल कर रहा है: संज्ञानात्मक बैंडविड्थ। लंबे समय तक रिपोर्ट और दस्तावेजों को पढ़ने में प्रतिदिन 2.8 घंटे बिताने के बजाय, टीमें अब सेकंडों में मुख्य तर्कों और डेटा को निकाल सकती हैं। प्रारंभिक परिणाम शोध समीक्षा समय में 73% की कमी और महत्वपूर्ण निष्कर्षों की 89% प्रतिधारण दर दिखाते हैं।",
    bullets: "• संज्ञानात्मक भार: आधुनिक उद्यम में अड़चन जानकारी प्राप्त करना नहीं, बल्कि पढ़ने का समय है।\n• बहु-प्रारूप एआई संश्लेषण: बिना पूरे दस्तावेज़ पढ़े मुख्य बिंदुओं और डेटा का तुरंत निष्कर्षण।\n• मापने योग्य लाभ: समीक्षा समय में 73% की कमी और 89% डेटा प्रतिधारण दर।\n• त्वरित निर्णय: वित्तीय और तकनीकी टीमों में रणनीतिक निर्णय लेने की गति में वृद्धि।",
    points: [
      "जानकारी की अड़चन पहुंच से हटकर संज्ञानात्मक समय पर आ गई है",
      "समीक्षा समय में 73% की महत्वपूर्ण कमी दर्ज की गई",
      "महत्वपूर्ण मात्रात्मक आंकड़ों की 89% प्रतिधारण दर",
      "रणनीतिक निर्णयों की गति को तेजी से बढ़ाता है"
    ]
  },
  zh: {
    short: "人工智能正在解决知识工作中最大的瓶颈：认知带宽。团队无需每天花费2.8小时线性阅读冗长报告，而是可以在数秒内提取核心论点与关键数据。早期应用显示，研究审阅时间减少了73%，关键量化发现的保留率高达89%。",
    bullets: "• 认知负担转变：企业的核心瓶颈不再是获取信息，而是处理信息的精力与时间。\n• 多格式智能提炼：分层解析支持在几秒内抓取论点与财务数据。\n• 可量化成效：审阅时间减少73%，核心数据保留率达89%。\n• 提升决策速度：为战略、法务与投研团队提供即时决策加速度。",
    points: [
      "信息瓶颈已从信息获取转为认知处理带宽",
      "企业团队研究审阅时间显著缩短 73%",
      "关键量化数据和里程碑保留率达到 89%",
      "全面提升高强度跨职能战略决策效率"
    ]
  },
  ja: {
    short: "人工知能はナレッジワークにおける最大のボトルネック、すなわち認知的帯域幅の限界を解消しています。毎日2.8時間を費やして長文のレポートを直線的に読む代わりに、チームは重要な論点とデータを数秒で抽出できるようになりました。初期導入では、調査レビュー時間が73％短縮され、重要データの保持率が89％に達することが示されています。",
    bullets: "• 認知的負荷の解消: 情報へのアクセスではなく、処理時間の確保が現在のボトルネックです。\n• 高度な要約処理: 全文を読まずに主要な論点と数値データを即座に抽出。\n• 実証された成果: レビュー時間を73%短縮し、重要データの定着率は89%を記録。\n• 意思決定の迅速化: 財務・法務・開発における戦略サイクルを劇的に加速します。",
    points: [
      "情報の課題はアクセス性から認知的処理キャパシティへ移行",
      "調査およびドキュメント確認時間を73%削減",
      "重要な定量的数値の保持率89%を達成",
      "スピードが求められる戦略的意思決定サイクルを加速"
    ]
  }
};

const SAMPLE_TEXT = `Artificial intelligence is fundamentally reshaping how knowledge workers digest, synthesize, and act upon vast volumes of information. Across enterprise organizations, academic institutions, and modern media companies, the primary operational bottleneck is no longer access to information—it is cognitive bandwidth. 

Every day, professionals spend an estimated 2.8 hours reading through lengthy quarterly financial earnings, technical specifications, legal contracts, research whitepapers, and slide decks. Modern multi-format language models trained on hierarchical document parsing enable readers to invert this workflow. Rather than consuming hundreds of pages linearly, readers can extract core theses, quantifiable metrics, and actionable decisions within seconds.

Key results from early deployments indicate a 73% reduction in research review time, an 89% retention rate of critical quantitative findings, and an immediate operational advantage for cross-functional teams navigating high-velocity decision cycles.`;

const FORMAT_TO_TOOL_SLUG = {
  text: "ai-text-summarizer",
  docx: "ai-word-doc-summarizer",
  pdf: "ai-pdf-summarizer",
  ppt: "ai-ppt-summarizer",
  yt: "youtube-video-summarizer",
  video: "ai-video-summarizer",
  images: "image-to-text-summarizer",
  audio: "ai-audio-summarizer",
  articles: "free-article-summarizer",
  web: "webpage-url-summarizer",
};

export const CalmWorkspace = ({ initialFormat = "text", initialText = "", className = "" }) => {
  const navigate = useNavigate();
  const detectInitialTab = () => {
    if (initialText) {
      if (initialText.includes("youtube.com") || initialText.includes("youtu.be")) return "yt";
      if (initialText.startsWith("http://") || initialText.startsWith("https://")) return "web";
    }
    return initialFormat;
  };

  const [activeTab, setActiveTab] = useState(detectInitialTab);
  const [inputText, setInputText] = useState(initialText);
  const [selectedFile, setSelectedFile] = useState(null);
  const [outputStyle, setOutputStyle] = useState("short");
  const [translateEnabled, setTranslateEnabled] = useState(false);
  const [targetLanguage, setTargetLanguage] = useState("es");
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);
  const [result, setResult] = useState(null);
  const [activeResultTab, setActiveResultTab] = useState("summary");
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef(null);

  const currentFormat = FORMATS.find((f) => f.id === activeTab) || FORMATS[0];
  const isUploadFormat = ["docx", "pdf", "ppt", "video", "images", "audio"].includes(activeTab);
  const isUrlFormat = ["yt", "web"].includes(activeTab);

  const wordCount = inputText.trim() ? inputText.trim().split(/\s+/).length : 0;
  const selectedLangObj = LANGUAGES.find((l) => l.code === targetLanguage) || LANGUAGES[1];

  const handleClear = () => {
    setInputText("");
    setSelectedFile(null);
    setResult(null);
  };

  const handleUseSample = () => {
    if (activeTab === "text" || activeTab === "articles") {
      setInputText(SAMPLE_TEXT);
    } else if (activeTab === "yt") {
      setInputText("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    } else if (activeTab === "web") {
      setInputText("https://en.wikipedia.org/wiki/Artificial_intelligence");
    } else {
      setSelectedFile({
        name: `sample-${activeTab}-document.${activeTab === "docx" ? "docx" : activeTab === "ppt" ? "pptx" : activeTab === "images" ? "png" : activeTab === "audio" ? "mp3" : activeTab === "video" ? "mp4" : "pdf"}`,
        size: "2.4 MB",
      });
      setInputText(`[Attached file: sample-${activeTab}-document]`);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile({
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
      });
      setInputText(`File ready: ${file.name}`);
    }
  };

  const handleGenerate = () => {
    const targetSlug = FORMAT_TO_TOOL_SLUG[activeTab] || "ai-text-summarizer";
    setIsProcessing(true);
    setProcessingStep(1);

    const payload = {
      slug: targetSlug,
      inputText: inputText.trim(),
      attachedFile: selectedFile
        ? {
            name: selectedFile.name,
            size: selectedFile.size,
            pages: `${currentFormat.label} Document`,
          }
        : null,
      summaryLength: outputStyle,
      translateEnabled,
      targetLanguage,
    };

    try {
      sessionStorage.setItem(`summora_studio_${targetSlug}`, JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }

    setTimeout(() => {
      setIsProcessing(false);
      setProcessingStep(0);
      navigate(`/tools/${targetSlug}/summary`, { state: payload });
    }, 450);
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!result) return;
    const blob = new Blob([result.text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `summora-summary-${activeTab}-${translateEnabled ? targetLanguage : "en"}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section id="workspace" className={`w-full ${className}`} data-testid="calm-workspace-section">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        {/* Main Workspace Card */}
        <div className="overflow-hidden rounded-[28px] border border-slate-300 bg-white p-6 shadow-[0_25px_60px_-25px_rgba(15,23,42,0.12)] sm:p-9">
          
          {/* Header Banner - Matches existing calm palette */}
          <div className="mb-6 rounded-[22px] bg-[#F7F5EE] p-6 sm:p-7 border border-slate-200/60">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-indigo-600">
                  THE CALM WORKSPACE
                </p>
                <h2 className="mt-2 font-serif text-3xl font-normal text-ink sm:text-[2.6rem] leading-[1.08]">
                  What do you want to make lighter?
                </h2>
              </div>
              <div className="flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1.5 border border-emerald-200/70 text-emerald-700 font-mono text-xs font-semibold shadow-xs">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                READY
              </div>
            </div>
          </div>

          {/* Format Tabs Bar (10 Tools) */}
          <div className="mb-6 flex gap-1.5 overflow-x-auto pb-2 scrollbar-none" role="tablist">
            {FORMATS.map((f) => {
              const Icon = f.icon;
              const isActive = activeTab === f.id;
              return (
                <button
                  key={f.id}
                  onClick={() => {
                    setActiveTab(f.id);
                    setResult(null);
                  }}
                  data-testid={`workspace-tab-${f.id}`}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all ${
                    isActive
                      ? "bg-ink text-white shadow-sm"
                      : "text-slate-600 hover:text-ink hover:bg-slate-100"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{f.label}</span>
                </button>
              );
            })}
          </div>

          {/* Input / Dropzone Area */}
          <div className="relative mb-6 rounded-2xl border border-dashed border-slate-300 bg-white p-5 transition-colors focus-within:border-indigo-500 hover:border-slate-400">
            {isUploadFormat && !inputText ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="flex min-h-[170px] cursor-pointer flex-col items-center justify-center text-center p-4"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-600 mb-3">
                  <Upload className="h-5 w-5" />
                </div>
                <p className="font-display text-base font-semibold text-ink">
                  {currentFormat.placeholder}
                </p>
                <p className="mt-1 font-mono text-xs text-slate-500">
                  Drag and drop file here, or click to browse
                </p>
              </div>
            ) : (
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={currentFormat.placeholder}
                rows={isUrlFormat ? 2 : 6}
                data-testid="workspace-input-textarea"
                className="w-full resize-none bg-transparent font-body text-sm sm:text-base text-ink placeholder:text-slate-500 focus:outline-none"
              />
            )}

            {/* Bottom Row inside dashed container */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <currentFormat.icon className="h-4 w-4 text-slate-500" />
                <span className="font-mono">{currentFormat.limit}</span>
                {wordCount > 0 && (
                  <span className="ml-2 font-mono text-indigo-600 font-medium">
                    · {wordCount} words
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3">
                {!inputText && !selectedFile && (
                  <button
                    onClick={handleUseSample}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
                  >
                    Load sample
                  </button>
                )}
                {(inputText || selectedFile) && (
                  <button
                    onClick={handleClear}
                    data-testid="workspace-clear-button"
                    className="text-xs font-medium text-slate-500 hover:text-rose-600 transition-colors"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Settings Section: Summary Style & Language Checkbox */}
          <div className="mb-6 space-y-3.5">
            {/* Summary Style Row */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <span className="font-body text-sm font-semibold text-slate-700">
                Summary style
              </span>
              <div className="flex rounded-full bg-slate-100 p-1 border border-slate-200/70" role="group">
                {OUTPUT_STYLES.map((style) => {
                  const isSelected = outputStyle === style.id;
                  return (
                    <button
                      key={style.id}
                      onClick={() => setOutputStyle(style.id)}
                      data-testid={`workspace-style-${style.id}`}
                      className={`relative rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold transition-all ${
                        isSelected
                          ? "bg-white text-ink shadow-xs"
                          : "text-slate-600 hover:text-ink"
                      }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="active-style-pill"
                          className="absolute inset-0 rounded-full bg-white shadow-xs"
                          transition={{ duration: 0.3 }}
                        />
                      )}
                      <span className="relative z-10">{style.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Language Checkbox & Selector Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-slate-100">
              <label className="flex items-center gap-2.5 cursor-pointer select-none group">
                <input
                  type="checkbox"
                  checked={translateEnabled}
                  onChange={(e) => setTranslateEnabled(e.target.checked)}
                  data-testid="workspace-language-checkbox"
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
                  data-testid="workspace-language-select"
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

          {/* Primary Action Button (Brand Indigo Palette) */}
          <button
            onClick={handleGenerate}
            disabled={isProcessing}
            data-testid="workspace-generate-button"
            className="group relative w-full overflow-hidden rounded-2xl bg-indigo-600 py-4 px-6 text-center text-sm sm:text-base font-semibold text-white shadow-[0_14px_30px_-10px_rgba(79,70,229,0.5)] transition-all duration-300 hover:bg-indigo-700 active:scale-[0.99] disabled:opacity-75"
          >
            <span className="flex items-center justify-center gap-2">
              <Sparkles className={`h-4 w-4 transition-transform group-hover:rotate-12 ${isProcessing ? "animate-spin" : ""}`} />
              <span>
                {isProcessing
                  ? processingStep === 1
                    ? "Reading document..."
                    : processingStep === 2
                    ? "Extracting key insights..."
                    : translateEnabled
                    ? `Translating to ${selectedLangObj.label.split(" ")[0]}...`
                    : "Synthesizing summary..."
                  : `Generate ${outputStyle === "bullets" ? "bullet points" : `${outputStyle} summary`}${
                      translateEnabled ? ` in ${selectedLangObj.label.split(" ")[0]}` : ""
                    }`}
              </span>
            </span>
          </button>

          {/* Results Display Section */}
          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="mt-8 rounded-2xl border border-slate-200 bg-[#FAF9F5] p-6 sm:p-7 shadow-xs"
                data-testid="workspace-result-box"
              >
                {/* Result Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4 mb-5">
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-7 w-7 place-items-center rounded-lg bg-indigo-600 text-white">
                      <Check className="h-4 w-4" />
                    </span>
                    <div>
                      <h4 className="font-display text-base font-bold text-ink flex items-center gap-2">
                        {result.title}
                        {result.language !== "English" && (
                          <span className="rounded-full bg-indigo-50 border border-indigo-200/60 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-indigo-700">
                            {result.language}
                          </span>
                        )}
                      </h4>
                      <p className="font-mono text-xs text-slate-500">
                        {result.originalWords} words → {result.summaryWords} words · Saved {result.readingTimeSaved}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCopy}
                      data-testid="workspace-copy-result"
                      className="flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copied ? "Copied" : "Copy"}</span>
                    </button>
                    <button
                      onClick={handleDownload}
                      data-testid="workspace-download-result"
                      className="flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download</span>
                    </button>
                  </div>
                </div>

                {/* Result Tabs */}
                <div className="mb-4 flex gap-2 border-b border-slate-200/60 pb-2">
                  {[
                    { id: "summary", label: "📝 Summary" },
                    { id: "mindmap", label: "🧠 Mind Map" },
                    { id: "takeaways", label: "💡 Takeaways" }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveResultTab(tab.id)}
                      className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                        activeResultTab === tab.id
                          ? "bg-ink text-white"
                          : "text-slate-600 hover:text-ink hover:bg-slate-200/50"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Tab 1: Summary */}
                {activeResultTab === "summary" && (
                  <div className="space-y-3 font-body text-sm sm:text-base leading-relaxed text-slate-800 whitespace-pre-line bg-white rounded-xl p-5 border border-slate-200/70">
                    {result.text}
                  </div>
                )}

                {/* Tab 2: Mind Map */}
                {activeResultTab === "mindmap" && (
                  <div className="grid gap-3 sm:grid-cols-2 bg-white rounded-xl p-5 border border-slate-200/70">
                    {result.mindmapNodes.map((node, i) => (
                      <div key={i} className="rounded-lg border border-indigo-100 bg-indigo-50/50 p-3.5">
                        <p className="font-mono text-[10px] uppercase font-bold text-indigo-600">Branch 0{i + 1}</p>
                        <h5 className="font-display text-sm font-bold text-ink mt-1">{node.title}</h5>
                        <p className="text-xs text-slate-600 mt-0.5">{node.sub}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Tab 3: Takeaways */}
                {activeResultTab === "takeaways" && (
                  <div className="bg-white rounded-xl p-5 border border-slate-200/70 space-y-2.5">
                    {result.keyPoints.map((pt, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                        <span>{pt}</span>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

        </div>

        {/* Sub-footer notes under card (matches picture) */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-3 text-xs text-slate-500 font-mono">
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Private by default
          </span>
          <button
            onClick={handleUseSample}
            className="hover:text-ink transition-colors cursor-pointer text-slate-600"
          >
            Try a text, link, or file →
          </button>
        </div>

      </div>
    </section>
  );
};
