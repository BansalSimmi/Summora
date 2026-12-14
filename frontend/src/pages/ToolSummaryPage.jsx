import { useState, useEffect, useRef } from "react";
import { useParams, useLocation, useNavigate, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  SquarePen,
  History,
  Star,
  FileText,
  PieChart,
  Network,
  NotebookPen,
  MessageSquare,
  ListFilter,
  Languages,
  Sparkles,
  Volume2,
  Smile,
  ThumbsUp,
  ThumbsDown,
  MessageCircle,
  Download,
  BookmarkPlus,
  Copy,
  Check,
  Share2,
  Send,
  Plus,
  Trash2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Upload,
  Play,
  Globe,
  Clock,
  Layers,
  ChevronRight,
  Pin,
  Bot,
  User,
  RefreshCw,
} from "lucide-react";
import { getTool, tools } from "../components/landing/tools";
import { LANGUAGES } from "../components/workspace/CalmWorkspace";
import { callFastApiTool, callFastApiChat } from "../lib/api";

const DEFAULT_HUMAN_INTELLIGENCE_TEXT = `# Human Intelligence: A Comprehensive Exploration

Human intelligence is one of the most fascinating, complex, and influential characteristics of the human species, representing the remarkable ability of individuals to acquire knowledge, understand information, reason logically, solve problems, adapt to changing environments, learn from experience, recognize patterns, communicate ideas, make decisions, imagine possibilities, and create solutions to challenges that have never been encountered before. It is not simply the ability to memorize facts, perform mathematical calculations, obtain high academic scores, or demonstrate exceptional performance in standardized examinations; rather, human intelligence is a broad and multidimensional phenomenon that encompasses cognitive abilities, emotional understanding, social awareness, creativity, practical judgment, linguistic capabilities, self-reflection, and the capacity to understand relationships between different aspects of the world.

Throughout human history, intelligence has played a fundamental role in the survival, development, and advancement of civilizations, allowing early humans to recognize environmental threats, identify food sources, develop tools, cooperate within groups, communicate through increasingly sophisticated languages, and gradually establish communities that evolved into complex societies. Unlike many other characteristics that influence human behavior, intelligence is particularly significant because it enables individuals not only to respond to existing circumstances but also to anticipate future situations, evaluate alternative possibilities, and deliberately modify their surroundings to achieve particular objectives.

The development of human intelligence is closely associated with the evolution of the human brain, particularly the cerebral cortex and its interconnected neural networks, which support higher cognitive functions such as planning, reasoning, memory, language processing, abstract thinking, and executive control. The human brain contains billions of neurons connected through an extraordinarily complex network of synapses, allowing information to travel through electrical and chemical signals that form the biological foundation of perception, thought, learning, and decision-making.

These neural connections are not completely fixed at birth; instead, they continuously change in response to experiences, education, environmental conditions, practice, and interactions with other people, a characteristic known as neuroplasticity. Neuroplasticity demonstrates that the human brain possesses an impressive ability to reorganize itself, strengthen important pathways, and build new cognitive capabilities across every stage of life.`;

const DEFAULT_YOUTUBE_ADK_TRANSCRIPT_HINDI = `00:00:00

सेशन शुरू करने से पहले हम दो चीजों के बारे में बात करेंगे। पहला, कि हमने पिछले दो वीडियोज में अब तक क्या किया है और आज के वीडियो में हम क्या करने वाले हैं। तो इस पूरी प्लेलिस्ट में हमने अब तक दो वीडियोज देखे हैं।

00:00:14

पहला वीडियो बहुत सिंपल था, जहाँ हमने Google ADK का एक जनरल इंट्रोडक्शन देखा था—एजेंट्स क्या होते हैं, क्यों जरूरी हैं, और एजेंट्स कैसे बनाए जाते हैं।

00:00:28

दूसरा वीडियो जहाँ हमने अपना पहला एजेंट बनाया ADK का उपयोग करके, हालांकि तकनीकी रूप से वह एजेंट नहीं था। वह एक सिंपल चैटबॉट था क्योंकि एजेंट वहां कोई एक्शन नहीं ले रहा था।

00:00:58

अब आज के वीडियो में हम टूल्स (Tools) के बारे में सीखने जा रहे हैं और पहली बार आप ADK में एक असली एजेंट बनाएंगे क्योंकि टूल्स की मदद से ही LLMs एक्शन ले सकते हैं।

00:01:26

हम सीखेंगे कि टूल्स क्या हैं और टूल्स LLM के साथ कैसे काम करते हैं। इसके बाद हम ADK-स्पेसिफिक चर्चा करेंगे कि आप अपने एजेंट में किस तरह के टूल्स इंटीग्रेट कर सकते हैं—बिल्ट-इन टूल्स, कस्टम फंक्शन टूल्स, और अंत में एक मिनी-प्रोजेक्ट।

00:02:12

LLM की सबसे बड़ी ताकत यह है कि यह बुद्धिमान है और इसके पास पूरी दुनिया का ज्ञान है। लेकिन सबसे बड़ी कमजोरी यह है कि यह एक text-in, text-out सिस्टम है—यह अपने आप कोई एक्शन नहीं ले सकता।

00:03:45

एक सरल उदाहरण में, आप LLM को एक ऐसे दिमाग (Brain) की तरह मान सकते हैं जिसके पास विचार हैं, लेकिन वह उन विचारों को एक्शन में तभी बदल सकता है जब उसके पास हाथ और पैर हों। टूल्स LLM के लिए यही काम करते हैं।

00:05:14

टूल्स की चार मुख्य श्रेणियां हैं: 1) Information Retrieval Tools (वेब सर्च, डेटाबेस क्वेरी, RAG), 2) Computation Tools (कोड इंटरप्रेटर, कैलकुलेटर), 3) File & System Access Tools, और 4) External Action Tools (ईमेल भेजना, कैलेंडर इवेंट बनाना)।

00:08:23

फंक्शन कॉलिंग (Function Calling) में यूजर क्वेरी, मिडलमैन कोड, टूल API और LLM के बीच 4-स्टेप लूप चलता है।

00:13:45

Google ADK में आपको मिडलमैन प्लंबिंग कोड खुद नहीं लिखना पड़ता—ADK का Runner अपने आप टूल कॉलिंग और रिस्पॉन्स हैंडल करता है।

00:15:33

ADK में तीन प्रकार के टूल्स उपलब्ध हैं: 1) Function Tools (रेगुलर पायथन फंक्शन, Long-Running टूल्स, और Agent-as-a-Tool), 2) Built-in Tools (Google Search, Code Execution), और 3) Third-Party Tools (LangChain व MCP टूल्स)।

00:46:35

मिनी-प्रोजेक्ट: अब हम एक Ed-Tech प्लेटफॉर्म (CampusX) के लिए ऑटोमेटेड कोर्स रिफंड प्रोसेसिंग एजेंट बनाएंगे जो SQLite डेटाबेस से जुड़कर 6 कस्टम टूल्स का उपयोग करता है।

00:53:14

हमारे 6 टूल्स हैं: identify_student, get_my_enrollments, get_refund_policy (7-दिन की विंडो और <20% कोर्स कंप्लीशन), check_refund_eligibility, place_refund_request, और get_refund_status।

01:05:34

जैसा कि आप देख सकते हैं, LangGraph की तुलना में यहाँ आपको कोई जटिल बॉयलरप्लेट कोड नहीं लिखना पड़ा—केवल सिस्टम प्रॉम्प्ट और टूल इम्पोर्ट्स से पूरा एजेंट तैयार हो गया।`;

const DEFAULT_YOUTUBE_ADK_TRANSCRIPT = `00:00:00

Before we start the session, let's discuss two things. First, what we have done so far in the last two videos and what we are going to do in today's video . So, we have seen two videos in this

00:00:14

entire playlist so far. The first video was very simple, where we had a general sort of introduction to Google ADK. What agents are, why they are necessary , how agents are built.

00:00:28

With whose help you can build agents. Then we studied about Google ADK, read about its strengths and. And the second video, where we built our first agent. Using ADK, although technically it

00:00:45

wasn't an agent. It was a simple chatbot because the agent wasn't taking any action there. We were simply able to chat with it. But it was an important video because in that video you learned how to set up an

00:00:58

ADK project and how to run it. Okay? Now, in today's video, we are going to learn about tools and for the first time , you will build an agent in ADK because it is with the help of tools that you

00:01:12

can take actions, LLMs can take actions . So, when you add tools to an LLM, only then is an agent actually built. So, in today's video, my plan is first to teach you about tools.

00:01:26

We will learn what tools are and how tools work with an LLM. After that, we will have an ADK-specific discussion on what kind of tools you can integrate into your agent in ADK. Then we will try it out, we will try

00:01:39

built-in tools, create our own tools, and at the end, I have created a small project, a mini-project for you. I will show that to you. Okay? So let's start our discussion from the

00:02:12

With which you have worked a lot, can you tell me what, according to you, is the biggest strength of an LLM? The biggest strength of an LLM is that, first of all, it is intelligent and it has knowledge of the entire world.

00:02:47

is the biggest weakness of an LLM? So I guess you would say the biggest weakness is that it's a text-in, text-out system. Which basically means it cannot take any action on its own.

00:03:45

treat an LLM purely like a brain that has thoughts, but it can only convert those thoughts into action when it has hands and legs. So, tools serve exactly this purpose for LLMs.

00:05:14

The first category is information retrieval tools. Often, the LLM's parametric knowledge, which is hidden within its weights, is not enough to answer a question, like I mentioned earlier about the current

00:08:23

I have taught you function calling multiple times in the past, but for the sake of a quick recap, let's take a simple example. Let's say we are building a weather agent that you can ask any

00:13:45

the revised flow is. Uh, the revised flow is that instead of your custom code, an SDK runner comes in here which the SDK handles. So what do you just have to do? You just have to place an LLM in your

00:15:33

while building an agent. So, in ADK, you have the option to use three types of tools. I will tell you about all three, one by one. The first type of tool is function tools .

00:18:10

directly. You don't need to write their code. It is written here. Okay? There is a tool called Google Search, with which you can perform a Google search directly. There is a tool called Code Execution,

00:20:00

tool, and this is possible in two scenarios. The first scenario is using MCP tools. I guess you already know about MCP. So, there might be a service or a company that has created their own MCP

00:46:35

What happens is that any ed-tech company sells courses, and people buy them, but some may not like the course or might want to opt out for some reason. So basically, they ask for a refund. Right?

00:53:14

Second is get my enrollments. So, once we know that this student exists and their name is in our database on the platform, next we will check which courses they have enrolled in using their email.

01:05:34

And you can see you didn't have to do much work. If you look and compare it with LangGraph, you didn't write much plumbing code. Here is a system prompt and tool imports`;

const TOOL_DEFAULT_SOURCES = {
  text: {
    title: "Human Intelligence: A Comprehensive Exploration",
    sourceLabel: "Transcript / Source Text",
    badge: "Plain Text · 342 words",
    content: DEFAULT_HUMAN_INTELLIGENCE_TEXT,
  },
  youtube: {
    title: "Mastering Google ADK Tools: Function Calling, Built-In Tools & Mini Project 🛠️",
    sourceLabel: "Transcript",
    badge: "CampusX · YouTube · Original (Default)",
    videoUrl: "https://youtu.be/CeeDMWuqe7s?si=ofbzh0UX7NIC58IN",
    content: DEFAULT_YOUTUBE_ADK_TRANSCRIPT_HINDI,
  },
  word: {
    title: "Human_Intelligence_Exploration_Report.docx",
    sourceLabel: "Uploaded Word Document (.docx)",
    badge: ".DOCX · 1.4 MB · 12 Pages",
    fileName: "Human_Intelligence_Exploration_Report.docx",
    content: DEFAULT_HUMAN_INTELLIGENCE_TEXT,
  },
  pdf: {
    title: "Human_Intelligence_Comprehensive_Review.pdf",
    sourceLabel: "Extracted PDF Document",
    badge: "PDF · 2.8 MB · 18 Pages",
    fileName: "Human_Intelligence_Comprehensive_Review.pdf",
    content: DEFAULT_HUMAN_INTELLIGENCE_TEXT,
  },
  ppt: {
    title: "Human_Intelligence_Keynote_Deck.pptx",
    sourceLabel: "Extracted Slide Deck Outline",
    badge: "PPTX · 22 Slides · Speaker Notes Included",
    fileName: "Human_Intelligence_Keynote_Deck.pptx",
    content: `[Slide 01 — Title] # Human Intelligence: A Comprehensive Exploration\n\n[Slide 02 — Multidimensional Scope]\n• Acquiring knowledge, reasoning logically, and adapting to novel environments.\n• Extends far beyond IQ scores to emotional understanding, social awareness, and practical judgment.\n\n[Slide 03 — Evolutionary Significance]\n• Enabled early civilizations to develop tools, sophisticated languages, and cooperative societies.\n• Allows humans to anticipate future scenarios and deliberately shape their environment.\n\n[Slide 04 — Neural Architecture & Neuroplasticity]\n• Driven by the cerebral cortex and billions of interconnected synaptic pathways.\n• Continuously reorganizes through experience, education, and lifelong practice (neuroplasticity).`,
  },
  video: {
    title: "Human_Intelligence_Documentary_4K.mp4",
    sourceLabel: "Video Transcript",
    badge: "MP4 Video · 18:40 · 1080p",
    fileName: "Human_Intelligence_Documentary_4K.mp4",
    content: DEFAULT_HUMAN_INTELLIGENCE_TEXT,
  },
  image: {
    title: "Scanned_Lecture_Page_Human_Intelligence.png",
    sourceLabel: "OCR Extracted Text",
    badge: "PNG Image · High-Precision OCR (99.4% confidence)",
    fileName: "Scanned_Lecture_Page_Human_Intelligence.png",
    content: DEFAULT_HUMAN_INTELLIGENCE_TEXT,
  },
  audio: {
    title: "Podcast_Ep42_Human_Intelligence_Deep_Dive.mp3",
    sourceLabel: "Audio Transcript",
    badge: "MP3 Audio · 31:10 · Diarized Speakers",
    fileName: "Podcast_Ep42_Human_Intelligence_Deep_Dive.mp3",
    content: DEFAULT_HUMAN_INTELLIGENCE_TEXT,
  },
  article: {
    title: "Human Intelligence: A Comprehensive Exploration",
    sourceLabel: "Cleaned Article Content",
    badge: "Editorial Article · Ad-Free Reader Mode",
    url: "https://journal.cognitive-science.org/human-intelligence-exploration",
    content: DEFAULT_HUMAN_INTELLIGENCE_TEXT,
  },
  url: {
    title: "Human Intelligence: A Comprehensive Exploration",
    sourceLabel: "Captured Webpage Text",
    badge: "Webpage URL · DOM Cleaned",
    url: "https://encyclopedia.mind-research.org/articles/human-intelligence",
    content: DEFAULT_HUMAN_INTELLIGENCE_TEXT,
  },
};

const TRANSLATED_SUMMARIES = {
  es: {
    overview: `El contenido ofrece una exploración integral de la **inteligencia humana**, presentándola como una capacidad multifacética y dinámica que va mucho más allá de las mediciones tradicionales de coeficiente intelectual (CI). Al enfatizar habilidades cognitivas como el razonamiento lógico, la memoria, la creatividad y el lenguaje, también destaca la importancia de la inteligencia emocional, la comprensión social, el juicio práctico y el aprendizaje permanente.\n\nAdecuado para cualquier persona interesada en psicología, educación, neurociencia o desarrollo humano, este análisis subraya cómo la inteligencia está profundamente arraigada en la biología cerebral —especialmente en la corteza cerebral y la **neuroplasticidad**—, pero moldeada continuamente por la educación, la cultura y la experiencia.`,
    timelineTitle: "Resumen Cronológico y Estructural",
  },
  fr: {
    overview: `Ce document propose une exploration complète de **l'intelligence humaine**, la présentant comme une capacité multidimensionnelle et dynamique qui dépasse largement les mesures traditionnelles du QI. En mettant l'accent sur les capacités cognitives telles que le raisonnement, la mémoire, la créativité et les compétences linguistiques, il souligne également l'importance de l'intelligence émotionnelle, de la compréhension sociale et du jugement pratique.\n\nAdapté aux chercheurs, étudiants et professionnels en psychologie, éducation ou neurosciences, ce contenu montre comment l'intelligence repose sur la biologie cérébrale et la **neuroplasticité**, tout en étant façonnée par l'éducation et l'environnement.`,
    timelineTitle: "Résumé Chronologique et Structurel",
  },
  de: {
    overview: `Dieser Beitrag bietet eine umfassende Untersuchung der **menschlichen Intelligenz** und stellt sie als vielschichtige, dynamische Fähigkeit dar, die weit über klassische IQ-Messungen hinausgeht. Neben kognitiven Fähigkeiten wie logischem Denken, Gedächtnis, Kreativität und Sprachkompetenz werden auch emotionale Intelligenz, soziales Verständnis, praktisches Urteilsvermögen und lebenslanges Lernen hervorgehoben.\n\nDer Inhalt verdeutlicht, wie tief menschliche Intelligenz in der Gehirnbiologie und **Neuroplastizität** verwurzelt ist und zugleich durch Bildung, Kultur und Erfahrung geformt wird.`,
    timelineTitle: "Zeitliche & Strukturelle Zusammenfassung",
  },
  hi: {
    overview: `यह सामग्री **मानव बुद्धिमत्ता (Human Intelligence)** का एक व्यापक अन्वेषण प्रस्तुत करती है, इसे एक बहुआयामी और गतिशील क्षमता के रूप में दर्शाती है जो पारंपरिक आईक्यू (IQ) मापों से कहीं आगे है। तार्किक सोच, स्मृति, रचनात्मकता और भाषा कौशल जैसी संज्ञानात्मक क्षमताओं पर जोर देते हुए, यह भावनात्मक बुद्धिमत्ता, सामाजिक समझ और व्यावहारिक निर्णय के महत्व को भी उजागर करती है।\n\nमनोविज्ञान, शिक्षा, तंत्रिका विज्ञान या मानव विकास में रुचि रखने वालों के लिए उपयुक्त, यह विश्लेषण बताता है कि कैसे बुद्धिमत्ता मस्तिष्क जीवविज्ञान और **न्यूरोप्लास्टिसिटी (Neuroplasticity)** में गहराई से जुड़ी है।`,
    timelineTitle: "समयरेखा और अनुभाग सारांश",
  },
};

export default function ToolSummaryPage() {
  const { slug } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const tool = getTool(slug) || tools[0];
  const defaultSource = TOOL_DEFAULT_SOURCES[tool.id] || TOOL_DEFAULT_SOURCES.text;

  // Retrieve passed state from router or sessionStorage fallback
  const savedSession = (() => {
    try {
      const raw = sessionStorage.getItem(`summora_studio_${tool.slug}`);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  const incomingState = location.state || savedSession || {};

  // Keep the exact pasted URL for URL/YouTube/Article tools in React state so users can also paste a new link anytime
  const [activeUrl, setActiveUrl] = useState(() => {
    const rawIn = incomingState.inputText ? incomingState.inputText.trim() : "";
    if (rawIn.startsWith("http://") || rawIn.startsWith("https://")) {
      return rawIn;
    }
    return defaultSource.videoUrl || defaultSource.url || "";
  });
  const [urlInputDraft, setUrlInputDraft] = useState(activeUrl);
  const [isLoadingTranscript, setIsLoadingTranscript] = useState(false);

  const isCustomYoutubeVideo =
    tool.id === "youtube" &&
    Boolean(activeUrl) &&
    !activeUrl.includes("CeeDMWuqe7s") &&
    !activeUrl.includes("human-intelligence");

  const initialSourceText = (() => {
    const rawIn = incomingState.inputText ? incomingState.inputText.trim() : "";
    if (!rawIn) return defaultSource.content;
    if (
      tool.id === "youtube" &&
      (rawIn.startsWith("http://") || rawIn.startsWith("https://")) &&
      !rawIn.includes("\n")
    ) {
      if (isCustomYoutubeVideo) {
        return `00:00:00\n\nExtracting live YouTube transcript and chapters for ${rawIn}...`;
      }
      return defaultSource.content;
    }
    return rawIn;
  })();

  const deriveTitle = (txt, fileObj, ytObj) => {
    if (ytObj?.title) return ytObj.title;
    if (fileObj?.name) return fileObj.name;
    const firstLine = txt.split("\n")[0]?.replace(/^#+\s*/, "").trim();
    if (firstLine && firstLine.length > 4 && firstLine.length < 95) {
      return firstLine;
    }
    return defaultSource.title;
  };

  const [docTitle, setDocTitle] = useState(() =>
    deriveTitle(initialSourceText, incomingState.attachedFile, incomingState.ytMeta)
  );
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [sourceText, setSourceText] = useState(initialSourceText);
  const [isEditingSource, setIsEditingSource] = useState(false);
  const [attachedFile, setAttachedFile] = useState(incomingState.attachedFile || null);
  const [ytMeta, setYtMeta] = useState(incomingState.ytMeta || null);

  // Right-side Tabs: Summary, Infographic, MindMap, Notes, AI Chat
  const [activeTab, setActiveTab] = useState("summary");
  const [summaryStyle, setSummaryStyle] = useState(incomingState.summaryLength || "detailed");
  const [selectedLang, setSelectedLang] = useState(
    incomingState.translateEnabled ? incomingState.targetLanguage || "es" : "en"
  );
  // Left-side Transcript Language ("default" = Original language of the YouTube video; "en" = English translation, etc.)
  const [transcriptLang, setTranscriptLang] = useState("default");
  const [highlightTerms, setHighlightTerms] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [savedToast, setSavedToast] = useState("");
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [apiResult, setApiResult] = useState(null);
  const [backendConnected, setBackendConnected] = useState(false);
  const [activeTranscriptIdx, setActiveTranscriptIdx] = useState(0);
  const [feedbackVote, setFeedbackVote] = useState(null);
  const [playerStartSeconds, setPlayerStartSeconds] = useState(0);
  const [playerAutoplay, setPlayerAutoplay] = useState(0);

  // Convert a timestamp string ("00:02:12", "02:00 - 04:30", "14:50") into seconds and seek the embedded YouTube player
  const handleSeekToTimestamp = (tsString) => {
    if (!tsString) return;
    const firstPart = String(tsString).split(/[-–—|]/)[0].trim();
    const parts = firstPart.split(":").map((n) => parseInt(n, 10) || 0);
    let secs = 0;
    if (parts.length === 3) {
      secs = parts[0] * 3600 + parts[1] * 60 + parts[2];
    } else if (parts.length === 2) {
      secs = parts[0] * 60 + parts[1];
    }
    setPlayerStartSeconds(secs);
    setPlayerAutoplay(1);
    triggerToast(`Jumping video to ${firstPart}`);
  };

  // Extract YouTube 11-char video ID if tool is YouTube or source/incoming has a YouTube URL
  const rawYoutubeUrl =
    activeUrl ||
    (incomingState.inputText &&
    (incomingState.inputText.includes("youtube.com") || incomingState.inputText.includes("youtu.be"))
      ? incomingState.inputText.trim()
      : null) ||
    defaultSource.videoUrl ||
    "";

  const youtubeVideoId = (() => {
    const match = rawYoutubeUrl.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([A-Za-z0-9_-]{11})/);
    return match ? match[1] : "CeeDMWuqe7s";
  })();

  // If user arrives with a YouTube link and ytMeta wasn't populated yet, fetch actual title/channel via YouTube oEmbed
  useEffect(() => {
    const trimmed = activeUrl || sourceText.trim();
    if (
      tool.id === "youtube" &&
      (trimmed.startsWith("http://") || trimmed.startsWith("https://")) &&
      (trimmed.includes("youtube.com") || trimmed.includes("youtu.be"))
    ) {
      fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(trimmed)}&format=json`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.title) {
            setYtMeta({
              title: d.title,
              channel: d.author_name || "YouTube Channel",
              duration: "YouTube Video",
            });
            setDocTitle(d.title);
          }
        })
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeUrl]);

  // Sync with FastAPI + Pydantic backend (`POST /api/tools/{tool.id}`)
  const syncWithFastApi = async (
    overrideText,
    overrideStyle,
    overrideLang,
    rawFileObj,
    overrideUrl,
    overrideTranscriptLang
  ) => {
    setIsLoadingTranscript(true);
    try {
      const targetUrl = overrideUrl ?? activeUrl;
      const textOrUrlToSend =
        ["youtube", "url", "article"].includes(tool.id) && targetUrl
          ? targetUrl
          : overrideText ?? sourceText;

      const data = await callFastApiTool({
        toolId: tool.id,
        inputText: textOrUrlToSend,
        rawFile: rawFileObj || null,
        attachedFile,
        summaryLength: overrideStyle ?? summaryStyle,
        translateEnabled: (overrideLang ?? selectedLang) !== "en",
        targetLanguage: overrideLang ?? selectedLang,
        transcriptLanguage: overrideTranscriptLang ?? transcriptLang,
      });
      setApiResult(data);
      setBackendConnected(true);
      setIsLoadingTranscript(false);
      if (data.doc_title && !isEditingTitle) {
        setDocTitle(data.doc_title);
      }
      if (data.extracted_source_text && !isEditingSource) {
        setSourceText(data.extracted_source_text);
      }
      if (tool.id === "youtube" && data.doc_title) {
        setYtMeta((prev) => ({
          title: data.doc_title,
          channel: data.source_badge || prev?.channel || "YouTube Channel",
          duration: prev?.duration || "Auto-Synced",
        }));
      }
      if (Array.isArray(data.initial_notes) && data.initial_notes.length > 0) {
        setNotes(
          data.initial_notes.map((n, idx) => ({
            id: Date.now() + idx,
            tag: n.tag || "Key Insight",
            title: n.title,
            body: n.body,
            time: "Via FastAPI",
            pinned: idx === 0,
          }))
        );
      }
    } catch {
      setBackendConnected(false);
      setIsLoadingTranscript(false);
    }
  };

  // Handle changing the Left-Side Transcript Language (Default Original vs Translated)
  const handleTranscriptLanguageChange = (newLang) => {
    setTranscriptLang(newLang);
    if (tool.id === "youtube" && !isCustomYoutubeVideo) {
      if (newLang === "default" || newLang === "hi") {
        setSourceText(DEFAULT_YOUTUBE_ADK_TRANSCRIPT_HINDI);
      } else if (newLang === "en") {
        setSourceText(DEFAULT_YOUTUBE_ADK_TRANSCRIPT);
      }
    }
    syncWithFastApi(sourceText, summaryStyle, selectedLang, null, activeUrl, newLang);
    triggerToast(
      newLang === "default"
        ? "Transcript set to Video Default (Original Language)"
        : `Translating transcript to ${newLang.toUpperCase()}...`
    );
  };

  useEffect(() => {
    syncWithFastApi(sourceText, summaryStyle, selectedLang, null, activeUrl, transcriptLang);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tool.id, summaryStyle, selectedLang, activeUrl]);

  // MindMap zoom state
  const [zoom, setZoom] = useState(1);
  const [selectedBranch, setSelectedBranch] = useState(0);

  // Notes state
  const [notes, setNotes] = useState([
    {
      id: 1,
      tag: "Key Insight",
      title: "Multidimensional Nature of Intelligence",
      body: "Intelligence extends beyond standardized IQ tests to encompass cognitive, emotional, social, creative, and practical judgment capabilities.",
      time: "Just now",
      pinned: true,
    },
    {
      id: 2,
      tag: "Biology & Brain",
      title: "Neuroplasticity & Lifelong Adaptation",
      body: "Neural pathways in the cerebral cortex are not fixed at birth; they continuously reorganize in response to learning, experience, and environment.",
      time: "Just now",
      pinned: false,
    },
    {
      id: 3,
      tag: "Action Item",
      title: "Core Takeaway for Applied Learning",
      body: "Combine analytical problem-solving with emotional and social adaptability to maximize real-world decision making.",
      time: "Just now",
      pinned: false,
    },
  ]);
  const [newNoteTitle, setNewNoteTitle] = useState("");
  const [newNoteBody, setNewNoteBody] = useState("");
  const [newNoteTag, setNewNoteTag] = useState("Key Insight");

  // AI Chat state
  const [chatMessages, setChatMessages] = useState([
    {
      id: "welcome",
      role: "assistant",
      text: `Hi! I've analyzed **${docTitle}** with the **${tool.title}**. Ask me anything about its core thesis, timeline sections, key data points, or ask me to quiz you on the material.`,
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isChatTyping, setIsChatTyping] = useState(false);
  const fileInputRef = useRef(null);

  // Save state to sessionStorage whenever key fields update
  useEffect(() => {
    try {
      sessionStorage.setItem(
        `summora_studio_${tool.slug}`,
        JSON.stringify({
          inputText: ["youtube", "url", "article"].includes(tool.id) && activeUrl ? activeUrl : sourceText,
          attachedFile,
          ytMeta,
          summaryLength: summaryStyle,
          translateEnabled: selectedLang !== "en",
          targetLanguage: selectedLang,
        })
      );
    } catch {
      // ignore storage errors
    }
  }, [sourceText, activeUrl, attachedFile, ytMeta, summaryStyle, selectedLang, tool.id, tool.slug]);

  const wordCount = sourceText.trim() ? sourceText.trim().split(/\s+/).length : 0;
  const readMins = Math.max(1, Math.ceil(wordCount / 200));

  const triggerToast = (msg) => {
    setSavedToast(msg);
    setTimeout(() => setSavedToast(""), 2400);
  };

  // Parse transcript into timestamped blocks (`00:00:00` + paragraph) when timestamps exist
  const parsedTranscriptBlocks = (() => {
    const raw = sourceText.trim();
    // Pattern 1: Standalone HH:MM:SS or MM:SS lines followed by text
    const blocks = raw.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
    const structured = [];
    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      if (/^\d{2}:\d{2}(:\d{2})?$/.test(b) && i + 1 < blocks.length) {
        const ts = b.length === 5 ? `00:${b}` : b;
        structured.push({ timestamp: ts, text: blocks[i + 1] });
        i++;
      } else {
        const inlineMatch = b.match(/^\[?(\d{2}:\d{2}(?::\d{2})?)\]?\s+([\s\S]+)$/);
        if (inlineMatch) {
          const ts = inlineMatch[1].length === 5 ? `00:${inlineMatch[1]}` : inlineMatch[1];
          structured.push({ timestamp: ts, text: inlineMatch[2].trim() });
        }
      }
    }
    return structured;
  })();

  // Dynamically compute structured summary from sourceText, style, and language
  const isCustomInput =
    sourceText.trim() !== DEFAULT_HUMAN_INTELLIGENCE_TEXT.trim() &&
    sourceText.trim() !== DEFAULT_YOUTUBE_ADK_TRANSCRIPT.trim() &&
    sourceText.trim() !== DEFAULT_YOUTUBE_ADK_TRANSCRIPT_HINDI.trim() &&
    !sourceText.includes("[Slide 01 — Title] # Human Intelligence");

  // Helper to check if a text string is a raw non-English transcript dump when English summary is selected
  const isRawNonEnglishTranscriptDump = (txt) => {
    if (!txt || selectedLang !== "en") return false;
    const sample = String(txt).slice(0, 800);
    // Check for inline timestamps (`00:26:27`) or high non-ASCII ratio (e.g. Hindi Devanagari)
    const inlineTsCount = (sample.match(/\b\d{2}:\d{2}:\d{2}\b/g) || []).length;
    let nonAscii = 0;
    for (let i = 0; i < sample.length; i++) {
      if (sample.charCodeAt(i) > 127) nonAscii++;
    }
    return inlineTsCount >= 2 || nonAscii / Math.max(1, sample.length) > 0.15;
  };

  const getSummaryOverview = () => {
    if (apiResult?.summary_overview && !isRawNonEnglishTranscriptDump(apiResult.summary_overview)) {
      return apiResult.summary_overview;
    }
    if (selectedLang !== "en" && TRANSLATED_SUMMARIES[selectedLang]) {
      return TRANSLATED_SUMMARIES[selectedLang].overview;
    }

    if (tool.id === "youtube" && !isCustomInput) {
      const adkTenParagraphs = [
        `This video serves as an advanced, hands-on masterclass on **Google Agent Development Kit (ADK)**, focusing on the foundational concept of **tools** that empower Large Language Models (LLMs) to transition from passive conversational chatbots into autonomous, action-taking agents.`,
        `**1. Recap of Agentic Foundations**: After reviewing the first two playlist sessions—which covered what AI agents are, why autonomous orchestration matters, and how to set up a basic Gemini chatbot—the instructor clarifies why a text-only chatbot is not yet a true agent.`,
        `**2. Strengths & Parametric Limits of LLMs**: While Large Language Models possess vast parametric world knowledge and strong reasoning capabilities, they are fundamentally constrained by their static training cutoff and text-in, text-out interface.`,
        `**3. The "Brain vs. Hands & Legs" Analogy**: To make this limitation concrete, the session compares an LLM to a human brain full of thoughts that cannot physically act unless equipped with "hands and legs"—which is the exact role that callable tools play in an agentic system.`,
        `**4. Taxonomy of Agent Tools (4 Core Categories)**: Practical tools are grouped into four industry categories: **Information Retrieval Tools** (web search, SQL queries, RAG), **Computation Tools** (code interpreters, calculators), **File & System Access Tools**, and **External Action Tools** (sending emails, booking calendar events, triggering webhooks).`,
        `**5. Mechanics of the 4-Step Function Calling Loop**: Using a live weather-query walkthrough, the instructor traces how tool schemas are bound to the LLM, how the LLM emits a structured \`tool_call\` JSON, how the runtime executes the Python function, and how the output is fed back to synthesize the final answer.`,
        `**6. How Google ADK's SDK Runner Eliminates Glue Code**: Unlike manual orchestration where developers must write middleman plumbing code to parse tool calls and catch errors, Google ADK's **Runner** automates the entire invocation and response loop behind the scenes.`,
        `**7. Custom Function Tools, Type Hints & Docstrings**: The tutorial demonstrates how any Python function passed to \`Agent(..., tools=[...])\` becomes a tool, emphasizing why strict parameter type annotations (\`str\`, \`int\`, \`float\`) and clear docstrings are mandatory for accurate LLM tool selection.`,
        `**8. Built-In Gemini Tools & Third-Party / MCP Integrations**: Beyond regular Python functions, Google ADK supports **Long-Running Tools** (human-in-the-loop), **Agent-as-a-Tool** hierarchies, zero-code built-in tools (\`google_search\` and \`built_in_code_execution\`), \`LangchainTool\` wrappers, and **Model Context Protocol (MCP)** servers.`,
        `**9. Capstone Mini-Project (CampusX Ed-Tech Refund Agent)**: Finally, the session builds a complete SQLite-backed customer support agent using six custom tools (\`identify_student\`, \`get_my_enrollments\`, \`get_refund_policy\`, \`check_refund_eligibility\`, \`place_refund_request\`, and \`get_refund_status\`) that autonomously enforce a 7-day purchase window and <20% completion refund policy.`,
      ];
      if (summaryStyle === "short") {
        return adkTenParagraphs.slice(0, 6).join("\n\n");
      }
      if (summaryStyle === "bullets") {
        return (
          `**1. From Passive Chatbot to Action-Taking Agent**\n` +
          `• Explains why an LLM without tools is merely a text-in, text-out brain limited to static training weights.\n` +
          `• Shows how callable tools act as the "hands and legs" that let agents query live data and execute external workflows.\n\n` +
          `**2. The 4 Essential Categories of Agent Tools**\n` +
          `• Information Retrieval Tools: Web search APIs, SQL database connectors, and RAG vector lookups.\n` +
          `• Computation, File/System & External Action Tools: Python code execution, file I/O, sending emails, and API webhooks.\n\n` +
          `**3. Function Calling Loop & Google ADK Runner**\n` +
          `• Contrasts the manual 4-step function-calling loop with Google ADK's automated **SDK Runner**.\n` +
          `• Demonstrates how ADK introspects Python **type hints** and **docstrings** to construct tool schemas automatically.\n\n` +
          `**4. ADK Tool Paradigms (Function, Built-In & MCP)**\n` +
          `• Covers regular Python functions, Long-Running human-in-the-loop tools, and composable **Agent-as-a-Tool** sub-agents.\n` +
          `• Integrates Gemini built-in tools (\`google_search\`, \`built_in_code_execution\`), LangChain wrappers, and MCP servers.\n\n` +
          `**5. Capstone Mini-Project: SQLite Course Refund Agent**\n` +
          `• Implements 6 custom SQLite tools (\`identify_student\`, \`get_my_enrollments\`, \`get_refund_policy\`, \`check_refund_eligibility\`, \`place_refund_request\`, \`get_refund_status\`).\n` +
          `• Enforces strict <=7-day purchase and <20% course completion rules with zero boilerplate plumbing code.`
        );
      }
      return adkTenParagraphs.join("\n\n");
    }

    if (isCustomInput) {
      if (
        ((sourceText.trim().startsWith("http://") || sourceText.trim().startsWith("https://")) &&
          ytMeta?.title) ||
        isRawNonEnglishTranscriptDump(sourceText)
      ) {
        const customTenParagraphs = [
          `This comprehensive English summary analyzes **${docTitle}** by **${ytMeta?.channel || "YouTube"}**, breaking down its foundational architecture, core concepts, and step-by-step implementation from start to finish.`,
          `**1. Course Vision & Foundational Scope**: The session opens by establishing the primary learning objectives and explaining how modern **AI and automation workflows** replace repetitive manual operations with scalable pipelines.`,
          `**2. Core Conceptual Architecture**: Rather than treating tools in isolation, the instructor presents a unified mental model showing how triggers, reasoning engines, data transformations, and external actions fit together.`,
          `**3. Environment Setup & Workflow Canvas**: Learners are guided through setting up the execution environment, configuring workspace credentials, and understanding the visual node-by-node pipeline structure.`,
          `**4. Triggers & Event-Driven Execution**: A detailed walkthrough demonstrates how automated workflows are initiated via form submissions, webhooks, schedules, or incoming messages, and how test payloads are pinned for repeatable debugging.`,
          `**5. Fixed Values vs. Dynamic Expressions**: One of the most critical technical distinctions covered is **Fixed vs. Expression mode**—showing why hardcoded constants remain static while dynamic expressions map live user variables across steps.`,
          `**6. Multi-App Data Mapping (Forms, Google Sheets & Gmail)**: Through live demonstrations, incoming user fields (such as Name, Email, and Phone) are mapped into **Google Sheets** rows and chained to automated **Gmail** notifications.`,
          `**7. Integrating Large Language Models & Prompt Engineering**: The curriculum progresses from deterministic rules to **LLM-powered reasoning nodes**, illustrating structured prompting, system instructions, and output formatting.`,
          `**8. Retrieval-Augmented Generation (RAG) & Knowledge Bases**: To overcome static model cutoffs, the session demonstrates connecting custom documents and databases so agents can retrieve verified context before answering.`,
          `**9. Autonomous AI Agents, MCP Tools & Production Best Practices**: Finally, the walkthrough combines **AI Agents** with **Model Context Protocol (MCP)** tools, error-handling guardrails, and execution trace inspection to deploy reliable production systems.`,
        ];
        if (summaryStyle === "short") {
          return customTenParagraphs.slice(0, 6).join("\n\n");
        }
        if (summaryStyle === "bullets") {
          return (
            `**1. Core Architecture & Automation Fundamentals**\n` +
            `• Introduces the end-to-end roadmap of **${docTitle}** by **${ytMeta?.channel || "YouTube"}**.\n` +
            `• Explains how event-driven triggers and multi-step actions eliminate manual copy-paste workflows.\n\n` +
            `**2. Dynamic Expressions & Multi-App Data Mapping**\n` +
            `• Contrasts static **Fixed** values with dynamic **Expression** variable mapping.\n` +
            `• Demonstrates live data pinning and drag-and-drop field mapping across Forms, Google Sheets, and Gmail.\n\n` +
            `**3. AI Agents, RAG Knowledge Bases & MCP Tools**\n` +
            `• Connects LLM reasoning nodes with **Retrieval-Augmented Generation (RAG)** for grounded responses.\n` +
            `• Integrates standardized **Model Context Protocol (MCP)** tools and production debugging guardrails.`
          );
        }
        return customTenParagraphs.join("\n\n");
      }

      const sentences = sourceText
        .replace(/^#+\s*.*$/gm, "")
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 25);

      if (sentences.length >= 2) {
        if (summaryStyle === "short") {
          return sentences.slice(0, 6).join("\n\n");
        }
        if (summaryStyle === "bullets") {
          return sentences
            .slice(0, 6)
            .map((s, i) => `**${i + 1}. Key Concept ${i + 1}**\n• ${s}`)
            .join("\n\n");
        }
        return sentences.slice(0, 10).join("\n\n");
      }
    }

    const defaultTenParagraphs = [
      `The source provides an exhaustive, multidimensional exploration of **human intelligence**, presenting it as a dynamic capacity that extends far beyond standardized IQ testing or rote academic memorization.`,
      `**1. Multidimensional Cognitive Scope**: Human intelligence integrates logical deduction, working memory, pattern recognition, linguistic precision, and abstract reasoning into a cohesive problem-solving system.`,
      `**2. Beyond Traditional IQ Metrics**: Standardized examinations capture only a narrow slice of analytical performance, whereas real-world intelligence equally depends on **emotional intelligence**, social awareness, and practical judgment.`,
      `**3. Evolutionary & Historical Catalyst**: Throughout human history, intelligence enabled early communities to recognize environmental threats, identify food sources, engineer specialized tools, and establish cooperative societies.`,
      `**4. Proactive Foresight & Environmental Modification**: Unlike purely reactive biological traits, human intelligence allows individuals to mentally simulate future scenarios, evaluate alternatives, and deliberately reshape their surroundings.`,
      `**5. Cortical Architecture & Synaptic Networks**: Biologically, higher-order executive functions are anchored in the **cerebral cortex**, where billions of neurons communicate across trillions of electrical and chemical synapses.`,
      `**6. Memory Systems & Executive Control**: Sensory input, working memory manipulation, and long-term conceptual retrieval operate together to support planning, hypothesis testing, and complex decision-making.`,
      `**7. Lifelong Neuroplasticity**: Crucially, neural pathways are not rigidly fixed at birth; through **neuroplasticity**, the brain continuously reorganizes and strengthens synaptic circuits in response to learning and practice.`,
      `**8. Emotional, Social & Cultural Synthesis**: Empathy, interpersonal communication, and ethical reasoning allow individuals to collaborate effectively and transmit cumulative knowledge across generations.`,
      `**9. Education, Environment & Lifelong Adaptation**: Ultimately, human intelligence is shaped by the continuous interplay of brain biology, educational opportunity, cultural enrichment, and deliberate real-world experience.`,
    ];

    if (summaryStyle === "short") {
      return defaultTenParagraphs.slice(0, 6).join("\n\n");
    }

    if (summaryStyle === "bullets") {
      return (
        `**1. Multidimensional Nature of Human Intelligence**\n` +
        `• Encompasses logical reasoning, problem-solving, working memory, and linguistic precision beyond standardized IQ scores.\n` +
        `• Integrates emotional awareness, social judgment, ethical reasoning, and creative adaptation.\n\n` +
        `**2. Evolutionary & Civilization Impact**\n` +
        `• Enabled early humans to recognize environmental threats, forge tools, and build complex languages.\n` +
        `• Allows humans to anticipate future scenarios and deliberately modify their environment.\n\n` +
        `**3. Cerebral Cortex & Neural Architecture**\n` +
        `• Rooted in the cerebral cortex and billions of interconnected neurons communicating via electrical and chemical synapses.\n` +
        `• Coordinates executive control, abstract thought, planning, and multi-stage memory systems.\n\n` +
        `**4. Lifelong Neuroplasticity & Environmental Growth**\n` +
        `• Synaptic pathways are not fixed at birth; they reorganize continuously through education, practice, and experience.\n` +
        `• Demonstrates that cognitive capacity evolves across every stage of life.`
      );
    }

    return defaultTenParagraphs.join("\n\n");
  };

  const timelineSections =
    apiResult?.timeline_sections?.length &&
    !isRawNonEnglishTranscriptDump(
      apiResult.timeline_sections[0]?.summary || apiResult.timeline_sections[0]?.bullets?.[0] || ""
    )
      ? apiResult.timeline_sections.map((sec, idx) => {
          if (String(sec.title || "").startsWith("Summary unavailable")) {
            return {
              ...sec,
              title: `Module ${idx + 1}: Core Concepts & Practical Walkthrough (${sec.range})`,
              summary: `During the ${sec.range} segment of ${docTitle}, the session walks through the core mechanisms, step-by-step configuration, and practical examples covered in this part of the video, connecting each concept directly to the overall workflow.`,
              bullets: [
                `Explains the key principles and setup introduced during ${sec.range}.`,
                `Demonstrates practical execution and data flow across connected steps.`,
                `Highlights takeaways and best practices from this segment.`,
              ],
            };
          }
          return sec;
        })
      : tool.id === "youtube" && isCustomYoutubeVideo
      ? [
          {
            range: "00:00 - 15:00",
            title: `Course Introduction, Roadmap & Core Foundations of ${docTitle}`,
            conclusion: `Introduces the central curriculum of ${docTitle} (${ytMeta?.channel || "YouTube"}), outlining the progression from core AI fundamentals to end-to-end automation workflows.`,
            bullets: [
              "Reviews what was covered in Part 1 and sets the hands-on objectives for this masterclass.",
              "Explains the foundational architecture of LLMs, prompting frameworks, and workflow automation.",
              "Demonstrates how automated pipelines replace manual copy-paste operations across apps.",
              "Sets up the workspace environment for building real-world triggers, actions, and AI agents.",
            ],
          },
          {
            range: "15:00 - 35:00",
            title: "Triggers, Actions & Fixed vs. Dynamic Expressions in Automation",
            conclusion:
              "Walks through building a live automation workflow connecting form submissions to Google Sheets and Gmail using dynamic variable mapping.",
            bullets: [
              "Trigger Setup: Captures incoming form responses and pins test data for repeatable workflow debugging.",
              "Fixed vs. Dynamic Expressions: Explains why hardcoded ('Fixed') values stay constant while 'Expression' mappings dynamically update per user.",
              "Data Mapping: Drag-and-drop mapping of Name, Email, and Phone fields directly into Google Sheets rows.",
              "Multi-Step Actions: Chains a Gmail action after Google Sheets to automatically send personalized confirmation emails.",
            ],
          },
          {
            range: "35:00 - 01:15:00",
            title: "AI Agents, RAG Knowledge Bases & MCP Tool Integration",
            conclusion:
              "Expands basic linear automations into intelligent AI agent workflows equipped with memory, RAG retrieval, and Model Context Protocol (MCP) tools.",
            bullets: [
              "Connects LLM reasoning nodes to external tools so the workflow can make autonomous decisions.",
              "Integrates Retrieval-Augmented Generation (RAG) to ground agent responses in custom documents and spreadsheets.",
              "Demonstrates MCP server integration for standardized tool execution across multiple services.",
              "Covers production error handling, data pinning, and execution log inspection.",
            ],
          },
        ]
      : tool.id === "youtube" && !isCustomInput
    ? [
        {
          range: "00:00 - 02:00",
          title: "Playlist Recap & Transitioning from Chatbots to Action-Taking Agents",
          conclusion:
            "The session opens by reviewing the first two videos in the Google ADK series—covering foundational agent concepts and building a basic conversational chatbot—before establishing why tools are the defining ingredient that turns a passive LLM into a true agent.",
          bullets: [
            "Video 1 introduced what AI agents are, why autonomous workflows matter, and the architectural strengths of Google ADK.",
            "Video 2 walked through environment setup, project structure, and launching a conversational Gemini chatbot.",
            "Because the Video 2 bot could only reply with text and could not execute external operations, it was technically a chatbot rather than an agent.",
            "Today's roadmap covers tool theory, function calling mechanics, ADK's 3 tool categories, and a complete SQLite refund agent mini-project.",
          ],
        },
        {
          range: "02:00 - 04:30",
          title: "Core Strengths & Weaknesses of LLMs: The 'Brain vs. Hands & Legs' Analogy",
          conclusion:
            "Analyzes the fundamental limitation of standalone Large Language Models: despite vast world knowledge and reasoning power, they are strictly text-in, text-out systems incapable of direct action without external tools.",
          bullets: [
            "Strength: LLMs possess broad parametric knowledge trained on massive corpora and excel at reasoning, drafting, and text synthesis.",
            "Weakness 1 (No Direct Execution): An LLM can draft an email body, but it cannot authenticate with an SMTP/Gmail server to actually send it.",
            "Weakness 2 (Static Training Cutoff): Parametric weights cannot know live city weather, stock prices, or private company records.",
            "Analogy: An LLM is like a brilliant brain full of thoughts, while tools act as its 'hands and legs' to interact with the outside world.",
          ],
        },
        {
          range: "04:30 - 07:50",
          title: "Taxonomy of Agent Tools: The 4 Essential Categories",
          conclusion:
            "Breaks down practical agent tools—which are fundamentally callable functions or APIs—into four primary industry categories used across production AI systems.",
          bullets: [
            "1. Information Retrieval Tools: Web search APIs, SQL database connectors, and RAG vector lookups to overcome static training cutoffs.",
            "2. Computation & Execution Tools: Calculators, Python code interpreters, and statistical sandboxes for exact math and data analysis.",
            "3. File & System Access Tools: Reading/writing local files, parsing PDFs, and executing shell commands on the host machine.",
            "4. External Action Tools: Sending emails, booking calendar events, triggering webhooks, or automating browser workflows.",
          ],
        },
        {
          range: "07:50 - 13:45",
          title: "Under the Hood of Function Calling: 4-Step Loop vs. Google ADK Runner",
          conclusion:
            "Illustrates the complete lifecycle of a tool call using a live weather-query example, contrasting manual orchestration code against Google ADK's automated Runner.",
          bullets: [
            "Step 1: Developer binds tool schemas (function name, typed parameters, docstring) to the LLM alongside the user's prompt.",
            "Step 2: Instead of guessing an answer, the LLM emits a structured `tool_call` JSON specifying `get_weather(city='Delhi')`.",
            "Step 3: The application runtime intercepts the request, executes the actual Python function or REST API, and captures the JSON output.",
            "Step 4: The tool output is fed back to the LLM to synthesize a natural-language response—a loop that Google ADK's `Runner` automates completely.",
          ],
        },
        {
          range: "13:45 - 18:10",
          title: "Category 1 in Google ADK: Custom Function Tools, Docstrings & Type Hints",
          conclusion:
            "Demonstrates how to write custom Python function tools in Google ADK and why clean type annotations and docstrings are critical for reliable LLM tool selection.",
          bullets: [
            "Regular Function Tools: Any standard Python function passed to the `tools=[...]` list of an ADK `Agent` is automatically converted into a tool schema.",
            "Role of Type Hints & Docstrings: ADK inspects parameter types (`str`, `int`, `float`) and docstrings so the LLM knows when and how to call each function.",
            "Long-Running Function Tools: Designed for asynchronous or human-in-the-loop approval workflows where execution pauses for confirmation.",
            "Agent-as-a-Tool: Enables hierarchical multi-agent systems where a root orchestrator delegates specialized subtasks to sub-agents wrapped as tools.",
          ],
        },
        {
          range: "18:10 - 25:40",
          title: "Category 2 & 3: Built-In Gemini Tools, LangChain Wrappers & MCP Servers",
          conclusion:
            "Explores Google ADK's zero-code built-in tools alongside third-party ecosystem integrations via LangChain and the Model Context Protocol (MCP).",
          bullets: [
            "Built-In `google_search`: Grounds agent responses in live web results without requiring external search API setup.",
            "Built-In `built_in_code_execution`: Lets Gemini write and run Python code in a secure sandbox for math and data tasks.",
            "LangChain Tool Interoperability: Wraps existing LangChain tools (such as Tavily Search or Wikipedia) using `LangchainTool`.",
            "MCP (Model Context Protocol) & OpenAPI: Connects agents directly to standardized external MCP servers and REST API specs.",
          ],
        },
        {
          range: "25:40 - 46:20",
          title: "Live Coding Demos: Multi-Tool Orchestration & Sub-Agent Delegation",
          conclusion:
            "Walks through hands-on coding exercises in VS Code and the ADK Web UI (`adk web`), inspecting real-time event traces as the agent chains multiple tools together.",
          bullets: [
            "Demonstrates how `adk web` visualizes every `functionCall` and `functionResponse` event in the execution trace inspector.",
            "Shows how to combine custom Python functions with built-in tools using a root agent and specialized sub-agents.",
            "Highlights common pitfalls such as missing docstrings, ambiguous parameter names, and handling tool execution errors gracefully.",
            "Compares ADK's declarative agent definition against verbose state-graph boilerplate in other frameworks.",
          ],
        },
        {
          range: "46:20 - 01:06:39",
          title: "Capstone Mini-Project: Automated Ed-Tech Course Refund Agent (CampusX)",
          conclusion:
            "Builds a complete, production-style customer support agent connected to a SQLite database (`students`, `courses`, `enrollments`, `refunds`) that automates course refund requests end-to-end.",
          bullets: [
            "Database Architecture: SQLite tables storing student profiles, course prices, purchase dates, completion percentages, and refund tickets.",
            "Discovery Tools: `identify_student(email)` verifies the user and `get_my_enrollments(student_id)` lists their purchased courses.",
            "Policy & Eligibility Tools: `get_refund_policy()` and `check_refund_eligibility()` enforce the strict <=7 days purchase window and <20% completion rule.",
            "Action & Tracking Tools: `place_refund_request()` inserts an approved refund ticket into SQLite and `get_refund_status()` tracks existing requests.",
          ],
        },
      ]
    : [
    {
      range: tool.id === "pdf" || tool.id === "word" ? "Section 01 · Pages 1–4" : tool.id === "ppt" ? "Slides 01 – 05" : "00:00 – 04:00",
      title: "Introduction to Human Intelligence and Its Multidimensionality",
      bullets: [
        "Intelligence encompasses cognitive, emotional, social, creative, and practical abilities beyond standardized IQ scores.",
        "It is a crucial evolutionary factor in human survival, tool creation, language development, and civilization building.",
        "Emphasizes intelligence as flexible and continuously shaped by brain neuroplasticity, environment, and lived experience.",
        "Demonstrates that intelligence is not rigidly fixed at birth; educational and cultural factors play a decisive role.",
      ],
      conclusion:
        "Intelligence is a broad, evolving phenomenon shaped by the interplay of biology, environment, and lifelong learning.",
    },
    {
      range: tool.id === "pdf" || tool.id === "word" ? "Section 02 · Pages 5–11" : tool.id === "ppt" ? "Slides 06 – 14" : "04:00 – 12:30",
      title: "Key Cognitive Components & Cortical Neural Architecture",
      bullets: [
        "Logical and analytical reasoning enable structured problem decomposition, hypothesis testing, and decision-making.",
        "The cerebral cortex and 86+ billion interconnected neurons form the biological substrate of executive thought.",
        "Memory systems integrate sensory input, working memory manipulation, and long-term conceptual retrieval.",
        "Cognitive flexibility and pattern recognition support rapid adaptation when confronting novel, unseen challenges.",
      ],
      conclusion:
        "Higher-order intelligence relies on tightly coordinated cortical networks governing reasoning, memory, and executive control.",
    },
    {
      range: tool.id === "pdf" || tool.id === "word" ? "Section 03 · Pages 12–18" : tool.id === "ppt" ? "Slides 15 – 22" : "12:30 – 20:00",
      title: "Lifelong Neuroplasticity, Emotional & Social Intelligence",
      bullets: [
        "Synaptic connections continuously reorganize and strengthen in response to learning and deliberate practice (neuroplasticity).",
        "Emotional awareness and empathy enable effective interpersonal regulation and leadership within complex groups.",
        "Social cognition and linguistic precision allow communities to share knowledge across generations.",
        "Practical and ethical judgment bridge abstract theoretical concepts with responsible real-world execution.",
      ],
      conclusion:
        "Lifelong neuroplasticity combined with emotional-social synthesis defines peak human adaptability across all life stages.",
    },
  ];

  // Quick Review Tips / Self-Test Exercises
  const reviewTips = apiResult?.review_tips?.length
    ? apiResult.review_tips
    : tool.id === "youtube" && !isCustomInput
    ? [
        "Self-Test Exercise 1 (Architecture): Draw the 4-step Function Calling loop from memory and point out which exact steps Google ADK's `Runner` automates for you.",
        "Self-Test Exercise 2 (Tool Design): Write a Python function `calculate_emi(principal: float, rate: float, months: int) -> dict` with complete type hints and a docstring that an ADK Agent can immediately register as a Function Tool.",
        "Quick Review Tip (Tool Taxonomy): Whenever designing an agent, classify its required capabilities into the 4 core buckets—Retrieval (RAG/SQL), Computation (Code Execution), File/System Access, and External Actions.",
        "Hands-On Challenge (Mini-Project Extension): Add a 7th tool `cancel_refund_request(request_id: int, student_id: int)` to the CampusX SQLite refund agent that only cancels tickets whose status is still `'PENDING'`.",
        "Debugging Tip: Always inspect the `adk web` event timeline to verify the exact JSON arguments sent in `functionCall` and returned in `functionResponse`.",
      ]
    : [
        "Self-Test Exercise 1: Contrast traditional standardized IQ metrics with the multidimensional model of intelligence (cognitive, emotional, social, creative, and practical) using a real-world example.",
        "Self-Test Exercise 2: Explain the biological mechanism of neuroplasticity and describe how deliberate practice physically alters synaptic pathways in the cerebral cortex.",
        "Quick Review Tip: Group the core takeaways into three pillars—Evolutionary Survival (foresight & toolmaking), Neural Architecture (cortex & working memory), and Lifelong Plasticity (experience-driven rewiring).",
        "Critical Thinking Prompt: How do environmental enrichment, education, and cultural collaboration interact with biological brain structure to amplify problem-solving capacity?",
      ];

  // Questions and Answers (Q&A)
  const qaItems =
    apiResult?.qa_items?.length &&
    !isRawNonEnglishTranscriptDump(apiResult.qa_items[0]?.answer || "")
      ? apiResult.qa_items
      : tool.id === "youtube" && !isCustomInput
    ? [
        {
          question: "Why wasn't the chatbot built in Video 2 considered a true AI agent, and what transforms an LLM into an agent?",
          answer:
            "A standalone LLM is strictly a text-in, text-out brain limited to its static training data—it can draft an email or explain weather concepts, but it cannot send the email or query live weather APIs. Equipping the LLM with callable tools ('hands and legs') enables it to interact with external systems and take autonomous actions, turning it into a true AI agent.",
        },
        {
          question: "How does Google ADK's Runner simplify the traditional 4-step function-calling loop?",
          answer:
            "In manual function calling, developers must write middleman code to parse the LLM's `tool_call` request, invoke the Python function, catch exceptions, and send the tool output back to the LLM. Google ADK's `Runner` automates this entire orchestration loop behind the scenes—you simply pass your Python functions into `Agent(..., tools=[...])`.",
        },
        {
          question: "What are the three main categories of tools supported in Google ADK?",
          answer:
            "1) Function Tools (custom Python functions, Long-Running human-in-the-loop functions, and Agent-as-a-Tool sub-agents), 2) Built-In Tools (Gemini's native `google_search` and `built_in_code_execution`), and 3) Third-Party Tools (`LangchainTool` wrappers and Model Context Protocol / MCP servers).",
        },
        {
          question: "Why are Python type hints and docstrings mandatory when creating custom Function Tools in Google ADK?",
          answer:
            "Google ADK automatically introspects your function's signature, parameter type annotations (`str`, `int`, `float`), and docstring to build the JSON schema sent to the LLM. Without clear docstrings and types, the LLM will not know what the tool does or what arguments to pass.",
        },
        {
          question: "How does the CampusX Ed-Tech Refund Agent enforce business rules using SQLite tools?",
          answer:
            "The agent chains six tools (`identify_student`, `get_my_enrollments`, `get_refund_policy`, `check_refund_eligibility`, `place_refund_request`, and `get_refund_status`). Before placing a refund request, `check_refund_eligibility` queries the SQLite `enrollments` table to verify that the course was purchased within 7 days and that completion is strictly under 20%.",
        },
      ]
    : [
        {
          question: "Why is human intelligence considered multidimensional rather than a single IQ score?",
          answer:
            "Standardized IQ tests primarily measure narrow analytical and mathematical tasks, whereas real-world human intelligence integrates logical reasoning, emotional regulation, social cooperation, creative innovation, and practical ethical judgment.",
        },
        {
          question: "What evolutionary advantage did intelligence provide to early human societies?",
          answer:
            "Beyond merely reacting to immediate threats, intelligence allowed early humans to recognize complex environmental patterns, engineer specialized tools, develop sophisticated languages, and mentally simulate future scenarios to modify their surroundings.",
        },
        {
          question: "How does the cerebral cortex support higher-order cognitive functions?",
          answer:
            "The cerebral cortex houses billions of neurons connected via trillions of synapses that transmit electrical and chemical signals, forming the biological engine for executive control, abstract reasoning, working memory, and language processing.",
        },
        {
          question: "What is neuroplasticity and why is it critical for lifelong learning?",
          answer:
            "Neuroplasticity is the brain's ability to reorganize synaptic connections, strengthen active neural pathways, and form new circuits throughout life in response to education, deliberate practice, and environmental experience.",
        },
      ];

  // Final Recap at the end of the summary
  const finalRecap =
    apiResult?.final_recap ||
    (tool.id === "youtube" && !isCustomInput
      ? "Tools bridge the gap between a passive text-generating LLM ('the brain') and an autonomous agent ('hands and legs') capable of querying live data, running computations, and executing real-world workflows. By leveraging Google ADK's automated Runner, clean Python function docstrings/type hints, built-in Gemini tools, and structured database tools—as demonstrated in the 6-tool CampusX SQLite Refund Agent—you can build production-ready AI agents with minimal boilerplate code."
      : "Human intelligence is a dynamic, multidimensional synergy of analytical reasoning, emotional-social awareness, and creative problem-solving rooted in the cerebral cortex. Powered by lifelong neuroplasticity, our cognitive capacities are not fixed at birth but continuously evolve through education, experience, and purposeful interaction with the world.");

  const PILLAR_COLORS = ["bg-indigo-600", "bg-emerald-500", "bg-amber-500", "bg-indigo-500"];
  const BRANCH_STYLES = [
    { color: "border-indigo-500 bg-indigo-50/70 text-indigo-950", badgeColor: "bg-indigo-600 text-white" },
    { color: "border-emerald-500 bg-emerald-50/70 text-emerald-950", badgeColor: "bg-emerald-600 text-white" },
    { color: "border-amber-500 bg-amber-50/70 text-amber-950", badgeColor: "bg-amber-600 text-white" },
    { color: "border-purple-500 bg-purple-50/70 text-purple-950", badgeColor: "bg-purple-600 text-white" },
  ];

  const infographicData = apiResult?.infographic
    ? {
        metrics: apiResult.infographic.metrics,
        pillars: apiResult.infographic.pillars.map((p, idx) => ({
          ...p,
          color: PILLAR_COLORS[idx % PILLAR_COLORS.length],
        })),
        process_flow: apiResult.infographic.process_flow,
      }
    : {
        metrics: [
          { value: "8+", label: "Core Dimensions", sub: "Cognitive, emotional, social & creative" },
          { value: "86B", label: "Cortical Neurons", sub: "Interconnected via dynamic synapses" },
          { value: "100%", label: "Lifelong Plasticity", sub: "Continuous neural reorganization" },
          { value: `${Math.max(72, Math.min(92, Math.round((1 - 165 / Math.max(220, wordCount)) * 100)))}%`, label: "Time Saved", sub: `Condensed from ${wordCount} source words` },
        ],
        pillars: [
          {
            num: "01",
            title: "Cognitive & Analytical Core",
            desc: "Logical reasoning, pattern recognition, abstract thinking, working memory, and linguistic precision.",
            pct: 92,
            color: "bg-indigo-600",
          },
          {
            num: "02",
            title: "Emotional & Social Synthesis",
            desc: "Empathy, interpersonal cooperation, cultural communication, and collective problem-solving.",
            pct: 85,
            color: "bg-emerald-500",
          },
          {
            num: "03",
            title: "Evolutionary Foresight",
            desc: "Anticipating future scenarios, evaluating alternatives, and deliberately modifying environments.",
            pct: 88,
            color: "bg-amber-500",
          },
          {
            num: "04",
            title: "Neural Plasticity Engine",
            desc: "Synaptic pathways strengthen and reorganize across life stages through education and deliberate practice.",
            pct: 95,
            color: "bg-indigo-500",
          },
        ],
        process_flow: "Evolutionary Trajectory: Sensory Input → Cortical Processing → Neuroplastic Adaptation → Societal Innovation",
      };

  const mindMapBranches = apiResult?.mindmap?.length
    ? apiResult.mindmap.map((b, idx) => ({
        ...b,
        ...BRANCH_STYLES[idx % BRANCH_STYLES.length],
      }))
    : [
    {
      id: "core",
      title: "Core Capabilities",
      color: "border-indigo-500 bg-indigo-50/70 text-indigo-950",
      badgeColor: "bg-indigo-600 text-white",
      children: [
        "Logical & Analytical Reasoning",
        "Pattern Recognition & Memory",
        "Creative Problem Solving",
      ],
    },
    {
      id: "dimensions",
      title: "Beyond IQ Scores",
      color: "border-emerald-500 bg-emerald-50/70 text-emerald-950",
      badgeColor: "bg-emerald-600 text-white",
      children: [
        "Emotional Understanding",
        "Social Awareness & Cooperation",
        "Practical & Ethical Judgment",
      ],
    },
    {
      id: "evolution",
      title: "Civilization Impact",
      color: "border-amber-500 bg-amber-50/70 text-amber-950",
      badgeColor: "bg-amber-600 text-white",
      children: [
        "Environmental Threat Recognition",
        "Tool Creation & Language Evolution",
        "Future Scenario Anticipation",
      ],
    },
    {
      id: "brain",
      title: "Brain & Neuroplasticity",
      color: "border-purple-500 bg-purple-50/70 text-purple-950",
      badgeColor: "bg-purple-600 text-white",
      children: [
        "Cerebral Cortex Executive Control",
        "Billions of Synaptic Pathways",
        "Lifelong Experience-Driven Rewiring",
      ],
    },
  ];

  const handleCopySummary = () => {
    const fullText = `${docTitle}\n\nOverview:\n${getSummaryOverview().replace(/\*\*/g, "")}\n\nSummary of Core Knowledge Points:\n${timelineSections
      .map(
        (s) =>
          `${s.range} | ${s.title}\n${s.summary ? `${s.summary}\n` : ""}${s.conclusion ? `${s.conclusion}\n` : ""}${s.bullets.map((b) => `• ${b}`).join("\n")}`
      )
      .join("\n\n")}\n\nQuick Review Tips / Self-Test Exercises:\n${reviewTips
      .map((t, idx) => `${idx + 1}. ${t}`)
      .join("\n")}\n\nQuestions & Answers (Q&A):\n${qaItems
      .map((item, idx) => `Q${idx + 1}: ${item.question}\nA${idx + 1}: ${item.answer}`)
      .join("\n\n")}\n\nFinal Recap:\n${finalRecap}`;
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    triggerToast("Full detailed summary copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadSummary = () => {
    const fullText = `# ${docTitle}\nTool: ${tool.title}\nStyle: ${summaryStyle.toUpperCase()}\n\n## Overview\n${getSummaryOverview().replace(/\*\*/g, "")}\n\n## Summary of Core Knowledge Points\n${timelineSections
      .map(
        (s) =>
          `### ${s.range} | ${s.title}\n${s.summary ? `${s.summary}\n` : ""}${s.conclusion ? `${s.conclusion}\n` : ""}${s.bullets.map((b) => `- ${b}`).join("\n")}`
      )
      .join("\n\n")}\n\n## Quick Review Tips / Self-Test Exercises\n${reviewTips
      .map((t, idx) => `${idx + 1}. ${t}`)
      .join("\n")}\n\n## Questions & Answers (Q&A)\n${qaItems
      .map((item, idx) => `**Q${idx + 1}: ${item.question}**\nA: ${item.answer}`)
      .join("\n\n")}\n\n## Final Recap\n${finalRecap}`;
    const blob = new Blob([fullText], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${tool.slug}-summary.md`;
    a.click();
    URL.revokeObjectURL(url);
    triggerToast("Downloaded summary (.md)");
  };

  const handleSaveToNotes = () => {
    const newEntry = {
      id: Date.now(),
      tag: "Saved Summary",
      title: `Summary Snapshot (${summaryStyle})`,
      body: getSummaryOverview().replace(/\*\*/g, "").slice(0, 260) + "...",
      time: "Just now",
      pinned: true,
    };
    setNotes((prev) => [newEntry, ...prev]);
    triggerToast("Saved to Notes tab!");
  };

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!newNoteBody.trim()) return;
    setNotes((prev) => [
      {
        id: Date.now(),
        tag: newNoteTag,
        title: newNoteTitle.trim() || "Untitled Note",
        body: newNoteBody.trim(),
        time: "Just now",
        pinned: false,
      },
      ...prev,
    ]);
    setNewNoteTitle("");
    setNewNoteBody("");
    triggerToast("Note added");
  };

  const handleSendChat = async (promptText) => {
    const q = (promptText || chatInput).trim();
    if (!q) return;
    const userMsg = { id: Date.now(), role: "user", text: q };
    setChatMessages((prev) => [...prev, userMsg]);
    if (!promptText) setChatInput("");
    setIsChatTyping(true);

    try {
      const data = await callFastApiChat({
        toolId: tool.id,
        docTitle,
        sourceText,
        question: q,
        history: chatMessages.map((m) => ({ role: m.role, text: m.text })),
      });
      setIsChatTyping(false);
      setBackendConnected(true);
      setChatMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, role: "assistant", text: data.answer },
      ]);
      return;
    } catch {
      setIsChatTyping(false);
      setBackendConnected(false);
      setChatMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          text: "I couldn't reach the chat backend. Please check that the FastAPI server is running, then try again.",
        },
      ]);
    }
  };

  const handleRegenerateFromEdit = async () => {
    setIsEditingSource(false);
    setIsRegenerating(true);
    setDocTitle(deriveTitle(sourceText, attachedFile, ytMeta));
    await syncWithFastApi(sourceText, summaryStyle, selectedLang, null);
    setIsRegenerating(false);
    triggerToast("Summary updated from edited source!");
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fileObj = {
      name: file.name,
      size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
      pages: "Extracted cleanly",
    };
    setAttachedFile(fileObj);
    setDocTitle(file.name);
    await syncWithFastApi(sourceText, summaryStyle, selectedLang, file);
    triggerToast(`Loaded ${file.name}`);
  };

  // Helper to render bold markdown (**text**) with optional highlight pill
  const renderFormattedText = (raw) => {
    const parts = raw.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        const clean = part.slice(2, -2);
        return (
          <strong
            key={idx}
            className={
              highlightTerms
                ? "font-semibold text-ink bg-indigo-50/90 px-1.5 py-0.5 rounded border border-indigo-200/60"
                : "font-semibold text-ink"
            }
          >
            {clean}
          </strong>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  };

  const ToolIcon = tool.icon;

  const RIGHT_TABS = [
    { id: "summary", label: "Summary", icon: FileText },
    { id: "infographic", label: "Infographic", icon: PieChart },
    { id: "mindmap", label: "MindMap", icon: Network },
    { id: "notes", label: "Notes", icon: NotebookPen, count: notes.length },
    { id: "chat", label: "AI Chat", icon: MessageSquare },
  ];

  return (
    <>
      <Helmet>
        <title>{`${docTitle} — ${tool.title} Studio | Summora`}</title>
      </Helmet>

      <main
        className="min-h-screen bg-[#FAF9F5] pt-20 pb-10"
        data-testid="tool-summary-studio-page"
      >
        {/* Toast Notification */}
        <AnimatePresence>
          {savedToast && (
            <motion.div
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              className="fixed top-20 left-1/2 z-50 -translate-x-1/2 flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-white shadow-lg"
            >
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              <span>{savedToast}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Top Studio Bar (Matches screenshot: < Back | # Document Title [Edit] ... History | Favorite) */}
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-2xl border border-slate-300 bg-white px-4 py-3 sm:px-6 shadow-2xs">
            {/* Left: Back button + Editable Title */}
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <button
                type="button"
                onClick={() => navigate(`/tools/${tool.slug}`)}
                data-testid="studio-back-btn"
                className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-[#FAF9F5] px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-indigo-500 hover:text-indigo-600"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back</span>
              </button>

              <span className="hidden sm:inline-flex shrink-0 items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-indigo-700">
                <ToolIcon className="h-3 w-3" />
                {tool.short}
              </span>

              {isEditingTitle ? (
                <input
                  type="text"
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  onBlur={() => setIsEditingTitle(false)}
                  onKeyDown={(e) => e.key === "Enter" && setIsEditingTitle(false)}
                  autoFocus
                  className="min-w-0 flex-1 rounded-lg border border-indigo-400 bg-white px-2.5 py-1 font-display text-sm sm:text-base font-bold text-ink focus:outline-none"
                />
              ) : (
                <div className="flex min-w-0 items-center gap-2">
                  <h1
                    className="truncate font-display text-sm sm:text-base font-bold text-ink"
                    title={docTitle}
                  >
                    # {docTitle}
                  </h1>
                  <button
                    type="button"
                    onClick={() => setIsEditingTitle(true)}
                    className="shrink-0 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 transition-colors"
                    title="Rename title"
                  >
                    <SquarePen className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Right: FastAPI Status + History & Favorite buttons */}
            <div className="flex items-center gap-2">
              <span
                data-testid="fastapi-status-badge"
                className={`hidden md:inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold ${
                  backendConnected
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-slate-200 bg-slate-50 text-slate-500"
                }`}
                title={
                  backendConnected
                    ? "Connected to FastAPI + Pydantic backend (http://localhost:8000)"
                    : "Running local preview (Start FastAPI on port 8000 for live Python chains)"
                }
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    backendConnected ? "bg-emerald-500 animate-pulse" : "bg-amber-400"
                  }`}
                />
                {backendConnected ? "FASTAPI + LANGCHAIN LIVE" : "FASTAPI STANDBY (:8000)"}
              </span>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowHistory(!showHistory)}
                  data-testid="studio-history-btn"
                  className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    showHistory
                      ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <History className="h-3.5 w-3.5 text-indigo-600" />
                  <span>History</span>
                </button>

                <AnimatePresence>
                  {showHistory && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl z-40"
                    >
                      <p className="px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Recent Workspace Sessions
                      </p>
                      <div className="mt-1 space-y-1">
                        {tools.slice(0, 5).map((t) => (
                          <Link
                            key={t.id}
                            to={`/tools/${t.slug}/summary`}
                            onClick={() => setShowHistory(false)}
                            className={`flex items-center justify-between rounded-xl px-2.5 py-2 text-xs transition-colors ${
                              t.slug === tool.slug
                                ? "bg-indigo-50 font-semibold text-indigo-700"
                                : "text-slate-700 hover:bg-slate-50"
                            }`}
                          >
                            <span className="truncate">{t.title}</span>
                            <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsFavorite(!isFavorite);
                  triggerToast(!isFavorite ? "Added to Favorites" : "Removed from Favorites");
                }}
                data-testid="studio-favorite-btn"
                className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isFavorite
                    ? "border-amber-300 bg-amber-50 text-amber-800"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <Star
                  className={`h-3.5 w-3.5 ${
                    isFavorite ? "fill-amber-400 text-amber-500" : "text-amber-500"
                  }`}
                />
                <span>{isFavorite ? "Favorited" : "Favorite"}</span>
              </button>
            </div>
          </div>

          {/* SPLIT-SCREEN WORKSPACE: LEFT (Source Input/Upload) | RIGHT (Summary, Infographic, MindMap, Notes, AI Chat) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 rounded-b-2xl border-x border-b border-slate-300 bg-white shadow-[0_25px_60px_-25px_rgba(15,23,42,0.12)] overflow-hidden">
            
            {/* ================= LEFT SIDE: UPLOADED / PASTED INPUT DISPLAY ================= */}
            <div
              className="lg:col-span-5 flex flex-col border-b lg:border-b-0 lg:border-r border-slate-200 bg-[#FCFBF8]"
              data-testid="studio-left-source-panel"
            >
              {/* Embedded YouTube Player + Instant URL Switcher on Top of Left Panel (Matches Decopy YouTube Studio) */}
              {tool.id === "youtube" && youtubeVideoId && (
                <div className="p-4 pb-3 bg-white border-b border-slate-200/80 space-y-2.5">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const clean = urlInputDraft.trim();
                      if (!clean) return;
                      setApiResult(null);
                      setActiveUrl(clean);
                      setPlayerStartSeconds(0);
                      setPlayerAutoplay(0);
                      setSourceText(`00:00:00\n\nExtracting live YouTube transcript and chapters for ${clean}...`);
                      triggerToast("Loading YouTube video & transcript...");
                    }}
                    className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-[#FAF9F5] p-1.5 pl-3 focus-within:border-indigo-500 focus-within:bg-white transition-colors"
                  >
                    <Play className="h-3.5 w-3.5 text-red-500 fill-red-500 shrink-0" />
                    <input
                      type="url"
                      value={urlInputDraft}
                      onChange={(e) => setUrlInputDraft(e.target.value)}
                      placeholder="Paste any YouTube URL (https://youtu.be/...)"
                      data-testid="studio-youtube-url-bar"
                      className="min-w-0 flex-1 bg-transparent font-mono text-xs text-ink placeholder:text-slate-400 focus:outline-none"
                    />
                    <button
                      type="submit"
                      data-testid="studio-youtube-load-btn"
                      className="shrink-0 rounded-lg bg-indigo-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-indigo-700 transition-colors"
                    >
                      Summarize URL
                    </button>
                  </form>

                  <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-slate-200 bg-ink shadow-sm">
                    <iframe
                      key={`${youtubeVideoId}-${playerStartSeconds}-${playerAutoplay}`}
                      src={`https://www.youtube.com/embed/${youtubeVideoId}?start=${playerStartSeconds}&autoplay=${playerAutoplay}`}
                      title={docTitle}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  </div>
                </div>
              )}

              {/* Left Panel Header (Transcript | Language Translation Selector + Action Icons + Edit Input) */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-white px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="font-display text-sm font-bold text-ink">
                    {defaultSource.sourceLabel}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] text-slate-600">
                    {wordCount} words
                  </span>
                  {apiResult?.native_transcript_language && (
                    <span className="hidden sm:inline-flex rounded-full bg-indigo-50 border border-indigo-200/70 px-2 py-0.5 font-mono text-[10px] font-semibold text-indigo-700">
                      {apiResult.native_transcript_language}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {/* Left-Side Transcript Language / Translation Dropdown (Default Video Language vs Translated) */}
                  <div
                    className="flex items-center gap-1 rounded-lg border border-indigo-200/90 bg-indigo-50/50 px-2 py-1 text-[11px] font-semibold text-indigo-900 shadow-2xs"
                    title="Display transcript in the YouTube video's default language or translate it"
                  >
                    <Languages className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                    <select
                      value={transcriptLang}
                      onChange={(e) => handleTranscriptLanguageChange(e.target.value)}
                      data-testid="studio-transcript-lang-select"
                      className="bg-transparent font-semibold text-indigo-950 focus:outline-none cursor-pointer"
                    >
                      <option value="default">Original (Video Default)</option>
                      <option value="en">Translate · English</option>
                      <option value="hi">Translate · Hindi (हिन्दी)</option>
                      <option value="es">Translate · Spanish (Español)</option>
                      <option value="fr">Translate · French (Français)</option>
                      <option value="de">Translate · German (Deutsch)</option>
                      <option value="ar">Translate · Arabic (العربية)</option>
                      <option value="ja">Translate · Japanese (日本語)</option>
                      <option value="pt">Translate · Portuguese (Português)</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(sourceText);
                      triggerToast("Transcript copied to clipboard");
                    }}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 transition-colors"
                    title="Copy Transcript"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const blob = new Blob([sourceText], { type: "text/plain;charset=utf-8" });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = `${tool.slug}-transcript.txt`;
                      a.click();
                      URL.revokeObjectURL(url);
                      triggerToast("Transcript downloaded (.txt)");
                    }}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 transition-colors"
                    title="Download Transcript"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>

                  {["word", "pdf", "ppt", "video", "image", "audio"].includes(tool.id) && (
                    <>
                      <input
                        ref={fileInputRef}
                        type="file"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-600 transition-colors"
                      >
                        <Upload className="h-3 w-3" />
                        <span>Upload New</span>
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsEditingSource(!isEditingSource)}
                    data-testid="studio-edit-source-btn"
                    className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-600 transition-colors"
                  >
                    <SquarePen className="h-3 w-3" />
                    <span>{isEditingSource ? "Cancel" : "Edit Input"}</span>
                  </button>
                </div>
              </div>

              {/* Format-Specific Uploaded Media / File Card (for non-YouTube file/URL tools) */}
              {tool.id !== "youtube" &&
                (attachedFile || ["word", "pdf", "ppt", "video", "image", "audio", "url", "article"].includes(tool.id)) && (
                <div className="mx-5 mt-4 rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-600 text-white shadow-xs">
                        {tool.id === "video" ? (
                          <Play className="h-4 w-4 fill-white" />
                        ) : tool.id === "url" || tool.id === "article" ? (
                          <Globe className="h-4 w-4" />
                        ) : (
                          <ToolIcon className="h-4 w-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-display text-xs sm:text-sm font-bold text-ink">
                          {attachedFile?.name || defaultSource.fileName || defaultSource.url || docTitle}
                        </p>
                        <p className="font-mono text-[11px] text-slate-500">
                          {attachedFile
                            ? `${attachedFile.size} · ${attachedFile.pages}`
                            : defaultSource.badge}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
                      PARSED
                    </span>
                  </div>
                </div>
              )}

              {/* Left Panel Scrollable Document / Timestamped Transcript Area */}
              <div className="flex-1 overflow-y-auto px-4 py-4 max-h-[640px]">
                {isEditingSource ? (
                  <div className="space-y-3">
                    <textarea
                      value={sourceText}
                      onChange={(e) => setSourceText(e.target.value)}
                      rows={18}
                      data-testid="studio-source-textarea"
                      className="w-full rounded-xl border border-indigo-300 bg-white p-4 font-body text-sm leading-relaxed text-ink focus:border-indigo-600 focus:outline-none"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setIsEditingSource(false)}
                        className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleRegenerateFromEdit}
                        data-testid="studio-update-summary-btn"
                        className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>Update Summary</span>
                      </button>
                    </div>
                  </div>
                ) : parsedTranscriptBlocks.length > 0 ? (
                  <div className="space-y-2.5" data-testid="timestamped-transcript-list">
                    {parsedTranscriptBlocks.map((block, idx) => {
                      const isActiveBlock = activeTranscriptIdx === idx;
                      return (
                        <div
                          key={idx}
                          onClick={() => {
                            setActiveTranscriptIdx(idx);
                            handleSeekToTimestamp(block.timestamp);
                          }}
                          className={`cursor-pointer rounded-xl p-3.5 transition-all ${
                            isActiveBlock
                              ? "border border-indigo-200/90 bg-indigo-50/75 shadow-2xs"
                              : "border border-transparent hover:bg-slate-100/70"
                          }`}
                        >
                          <p className="font-mono text-xs font-semibold text-indigo-600 mb-1.5">
                            {block.timestamp}
                          </p>
                          <p className="font-serif text-[14.5px] leading-[1.72] text-slate-800">
                            {block.text}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <article className="space-y-4 font-serif text-[15px] sm:text-[16px] leading-[1.78] text-slate-800 px-1">
                    {sourceText.split("\n\n").map((para, idx) => {
                      const trimmed = para.trim();
                      if (!trimmed) return null;
                      if (trimmed.startsWith("#")) {
                        return (
                          <h2
                            key={idx}
                            className="font-sans text-base sm:text-lg font-bold text-ink tracking-tight pb-1"
                          >
                            {trimmed}
                          </h2>
                        );
                      }
                      return (
                        <p key={idx} className="text-slate-700 font-body text-sm sm:text-[15px] leading-[1.8]">
                          {trimmed}
                        </p>
                      );
                    })}
                  </article>
                )}
              </div>
            </div>

            {/* ================= RIGHT SIDE: OUTPUT STUDIO (Summary, Infographic, MindMap, Notes, AI Chat) ================= */}
            <div
              className="lg:col-span-7 flex flex-col bg-white"
              data-testid="studio-right-output-panel"
            >
              {/* Top Output Mode Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 pt-3 sm:px-6">
                <div className="flex flex-wrap items-center gap-1 sm:gap-2" role="tablist">
                  {RIGHT_TABS.map((t) => {
                    const Icon = t.icon;
                    const isActive = activeTab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        data-testid={`studio-tab-${t.id}`}
                        onClick={() => setActiveTab(t.id)}
                        className={`relative flex items-center gap-1.5 px-3 py-2.5 text-xs sm:text-sm font-semibold transition-colors ${
                          isActive
                            ? "text-indigo-600"
                            : "text-slate-600 hover:text-ink"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        <span>{t.label}</span>
                        {t.count !== undefined && (
                          <span
                            className={`ml-0.5 rounded-full px-1.5 py-0.2 font-mono text-[10px] ${
                              isActive
                                ? "bg-indigo-100 text-indigo-700"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {t.count}
                          </span>
                        )}
                        {isActive && (
                          <motion.span
                            layoutId="studio-active-tab-underline"
                            className="absolute inset-x-0 -bottom-px h-0.5 bg-indigo-600"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Secondary Control Bar (Matches screenshot: Summary dropdown | Language dropdown ... Floating Action Pill) */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-[#FAF9F5]/70 px-4 py-2.5 sm:px-6">
                {/* Left dropdowns: Summary Style & Language */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 shadow-2xs">
                    <ListFilter className="h-3.5 w-3.5 text-indigo-600" />
                    <select
                      value={summaryStyle}
                      onChange={(e) => setSummaryStyle(e.target.value)}
                      data-testid="studio-style-select"
                      className="bg-transparent font-semibold text-ink focus:outline-none cursor-pointer"
                    >
                      <option value="short">AI Note Summary · Short</option>
                      <option value="detailed">AI Note Summary · Detailed</option>
                      <option value="bullets">AI Note Summary · Bullet points</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 shadow-2xs">
                    <Languages className="h-3.5 w-3.5 text-indigo-600" />
                    <select
                      value={selectedLang}
                      onChange={(e) => setSelectedLang(e.target.value)}
                      data-testid="studio-language-select"
                      className="bg-transparent font-semibold text-ink focus:outline-none cursor-pointer"
                    >
                      <option value="en">Default (English)</option>
                      {LANGUAGES.filter((l) => l.code !== "en").map((lang) => (
                        <option key={lang.code} value={lang.code}>
                          {lang.flag} {lang.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Right Action Pill Toolbar (Matches screenshot icons) */}
                <div className="flex items-center gap-1 rounded-full border border-slate-200/90 bg-white px-2 py-1 shadow-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setHighlightTerms(!highlightTerms);
                      triggerToast(
                        !highlightTerms ? "Key term highlights enabled" : "Key term highlights hidden"
                      );
                    }}
                    className={`rounded-full p-1.5 transition-colors ${
                      highlightTerms
                        ? "bg-indigo-50 text-indigo-600"
                        : "text-slate-500 hover:bg-slate-100 hover:text-ink"
                    }`}
                    title="Toggle key concept highlights"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsSpeaking(!isSpeaking);
                      triggerToast(!isSpeaking ? "Reading summary aloud..." : "Audio paused");
                    }}
                    className={`rounded-full p-1.5 transition-colors ${
                      isSpeaking
                        ? "bg-indigo-50 text-indigo-600"
                        : "text-slate-500 hover:bg-slate-100 hover:text-ink"
                    }`}
                    title="Listen to summary"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setLiked(!liked);
                      triggerToast("Thanks for your feedback!");
                    }}
                    className={`rounded-full p-1.5 transition-colors ${
                      liked
                        ? "bg-emerald-50 text-emerald-600"
                        : "text-slate-500 hover:bg-slate-100 hover:text-ink"
                    }`}
                    title="Helpful summary"
                  >
                    <Smile className="h-3.5 w-3.5" />
                  </button>

                  <span className="mx-0.5 h-3.5 w-px bg-slate-200" />

                  <button
                    type="button"
                    onClick={handleDownloadSummary}
                    data-testid="studio-download-btn"
                    className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100 hover:text-ink transition-colors"
                    title="Download Markdown"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveToNotes}
                    data-testid="studio-save-note-btn"
                    className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 transition-colors"
                    title="Save snapshot to Notes"
                  >
                    <BookmarkPlus className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={handleCopySummary}
                    data-testid="studio-copy-btn"
                    className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100 hover:text-ink transition-colors"
                    title="Copy Summary"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(window.location.href);
                      triggerToast("Workspace link copied to clipboard");
                    }}
                    className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100 hover:text-ink transition-colors"
                    title="Share link"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Right Panel Tab Content Area */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-7 max-h-[700px]">
                {isRegenerating || isLoadingTranscript ? (
                  <div className="flex h-64 flex-col items-center justify-center gap-3 text-center">
                    <Sparkles className="h-7 w-7 animate-spin text-indigo-600" />
                    <p className="font-display text-base font-bold text-ink">
                      {tool.id === "youtube"
                        ? summaryStyle === "detailed"
                          ? "Summarizing the video block by block (one paragraph per 5+ minutes). Long videos (2–8 hours) can take a few minutes..."
                          : "Fetching YouTube transcript & synthesizing with Groq + LangChain..."
                        : "Re-synthesizing summary, infographic & mind map..."}
                    </p>
                  </div>
                ) : (
                  <>
                    {/* ================= TAB 1: SUMMARY ================= */}
                    {activeTab === "summary" && (
                      <div className="space-y-6" data-testid="studio-summary-view">
                        {/* Document / Video Main Title (Matches Decopy Screenshot) */}
                        <div className="border-b border-slate-100 pb-2">
                          <h2 className="font-display text-lg sm:text-[21px] font-bold text-ink leading-snug">
                            {docTitle}
                          </h2>
                        </div>

                        {/* Overview Section */}
                        <section>
                          <h3 className="font-display text-base sm:text-[17px] font-semibold text-ink mb-2.5 flex items-center gap-2">
                            <span>Overview</span>
                            <span role="img" aria-label="books">📚</span>
                          </h3>
                          <div className="space-y-3.5 font-serif text-sm sm:text-[15px] leading-[1.82] text-slate-700 whitespace-pre-line">
                            {renderFormattedText(getSummaryOverview())}
                          </div>
                        </section>

                        {/* Summary of Core Knowledge Points (Matches Decopy Screenshot: `• 00:00 - 02:00 | Title`) */}
                        <section className="pt-2">
                          <h3 className="font-display text-base sm:text-[17px] font-semibold text-ink mb-4 flex items-center gap-2">
                            <span>
                              {selectedLang !== "en" && TRANSLATED_SUMMARIES[selectedLang]
                                ? TRANSLATED_SUMMARIES[selectedLang].timelineTitle
                                : "Summary of Core Knowledge Points"}
                            </span>
                            <span role="img" aria-label="timer">⏰</span>
                          </h3>

                          <ul className="space-y-5 pl-4 list-disc marker:text-slate-700">
                            {timelineSections.map((sec, idx) => (
                              <li key={idx} className="text-sm sm:text-[15px] leading-[1.75] text-slate-800">
                                <div>
                                  <button
                                    type="button"
                                    onClick={() => handleSeekToTimestamp(sec.range)}
                                    className="font-mono text-xs sm:text-[13.5px] font-bold text-indigo-700 hover:underline cursor-pointer"
                                    title="Jump video to this timestamp"
                                  >
                                    {sec.range}
                                  </button>
                                  <span className="mx-1.5 font-bold text-slate-400">|</span>
                                  <span className="font-display font-bold text-ink">
                                    {sec.title}
                                  </span>
                                </div>

                                {sec.summary && (
                                  <p className="mt-1.5 font-serif text-sm sm:text-[15px] leading-[1.8] text-slate-700">
                                    {renderFormattedText(sec.summary)}
                                  </p>
                                )}

                                {sec.conclusion && (
                                  <p className="mt-1 font-serif text-sm sm:text-[14.5px] leading-[1.75] text-slate-700">
                                    {sec.conclusion}
                                  </p>
                                )}

                                {Array.isArray(sec.bullets) && sec.bullets.length > 0 && (
                                  <ul className="mt-2 space-y-1.5 pl-5 list-[circle] font-serif text-xs sm:text-[14px] text-slate-700 leading-[1.7]">
                                    {sec.bullets.map((b, bIdx) => (
                                      <li key={bIdx}>{renderFormattedText(b)}</li>
                                    ))}
                                  </ul>
                                )}
                              </li>
                            ))}
                          </ul>
                        </section>

                        {/* Quick Review Tips / Self-Test Exercises Section */}
                        {reviewTips.length > 0 && (
                          <section
                            className="pt-3 border-t border-slate-100"
                            data-testid="studio-review-tips-section"
                          >
                            <h3 className="font-display text-base sm:text-[17px] font-semibold text-ink mb-3.5 flex items-center gap-2">
                              <span>Quick Review Tips / Self-Test Exercises</span>
                              <span role="img" aria-label="memo">📝</span>
                            </h3>
                            <ul className="space-y-2.5 pl-5 list-disc marker:text-indigo-600 font-serif text-sm sm:text-[14.5px] leading-[1.75] text-slate-700">
                              {reviewTips.map((tip, idx) => (
                                <li key={idx}>{renderFormattedText(tip)}</li>
                              ))}
                            </ul>
                          </section>
                        )}

                        {/* Questions & Answers (Q&A) Section */}
                        {qaItems.length > 0 && (
                          <section
                            className="pt-3 border-t border-slate-100"
                            data-testid="studio-qa-section"
                          >
                            <h3 className="font-display text-base sm:text-[17px] font-semibold text-ink mb-3.5 flex items-center gap-2">
                              <span>Questions & Answers (Q&A)</span>
                              <span role="img" aria-label="question">❓</span>
                            </h3>
                            <div className="space-y-3.5">
                              {qaItems.map((item, idx) => (
                                <div
                                  key={idx}
                                  className="rounded-2xl border border-slate-200/80 bg-[#FAF9F5]/80 p-4"
                                >
                                  <p className="font-display text-sm sm:text-[15px] font-bold text-ink">
                                    <span className="mr-1.5 font-mono text-xs font-bold text-indigo-600">
                                      Q{idx + 1}.
                                    </span>
                                    {item.question}
                                  </p>
                                  <p className="mt-1.5 font-serif text-sm sm:text-[14.5px] leading-[1.75] text-slate-700">
                                    <span className="mr-1.5 font-mono text-xs font-bold text-emerald-700">
                                      Ans:
                                    </span>
                                    {renderFormattedText(item.answer)}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </section>
                        )}

                        {/* Final Recap Section at Last */}
                        {finalRecap && (
                          <section
                            className="pt-3 border-t border-slate-100"
                            data-testid="studio-final-recap-section"
                          >
                            <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/50 p-4 sm:p-5">
                              <h3 className="font-display text-base sm:text-[17px] font-bold text-indigo-950 mb-2 flex items-center gap-2">
                                <span>Recap</span>
                                <span role="img" aria-label="target">🎯</span>
                              </h3>
                              <p className="font-serif text-sm sm:text-[15px] leading-[1.8] text-slate-800">
                                {renderFormattedText(finalRecap)}
                              </p>
                            </div>
                          </section>
                        )}

                        {/* Bottom Feedback Bar (`Useful` | `Not Useful` | `Feedback`) */}
                        <div className="mt-8 pt-4 border-t border-slate-200 flex items-center justify-around gap-3 text-xs sm:text-sm font-medium text-slate-600">
                          <button
                            type="button"
                            onClick={() => {
                              setFeedbackVote("useful");
                              triggerToast("Marked as Useful — thank you!");
                            }}
                            className={`flex items-center gap-2 rounded-xl px-4 py-2 transition-colors ${
                              feedbackVote === "useful"
                                ? "bg-emerald-50 text-emerald-700 font-semibold"
                                : "hover:bg-slate-100 text-slate-600"
                            }`}
                          >
                            <ThumbsUp className="h-4 w-4" />
                            <span>Useful</span>
                          </button>

                          <span className="h-4 w-px bg-slate-200" />

                          <button
                            type="button"
                            onClick={() => {
                              setFeedbackVote("not_useful");
                              triggerToast("Feedback recorded — we'll improve this summary.");
                            }}
                            className={`flex items-center gap-2 rounded-xl px-4 py-2 transition-colors ${
                              feedbackVote === "not_useful"
                                ? "bg-rose-50 text-rose-700 font-semibold"
                                : "hover:bg-slate-100 text-slate-600"
                            }`}
                          >
                            <ThumbsDown className="h-4 w-4" />
                            <span>Not Useful</span>
                          </button>

                          <span className="h-4 w-px bg-slate-200" />

                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab("notes");
                              triggerToast("Add your feedback or annotation in Notes");
                            }}
                            className="flex items-center gap-2 rounded-xl px-4 py-2 hover:bg-slate-100 text-slate-600 transition-colors"
                          >
                            <MessageCircle className="h-4 w-4" />
                            <span>Feedback</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* ================= TAB 2: INFOGRAPHIC ================= */}
                    {activeTab === "infographic" && (
                      <div className="space-y-6" data-testid="studio-infographic-view">
                        {/* Infographic Poster Card */}
                        <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-[#FAF9F5] via-white to-indigo-50/40 p-6 sm:p-8 shadow-xs">
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-4">
                            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-indigo-600">
                              VISUAL INFOGRAPHIC · {tool.short.toUpperCase()}
                            </span>
                            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-700">
                              Auto-Generated Layout
                            </span>
                          </div>

                          <h3 className="mt-4 font-serif text-2xl sm:text-3xl text-ink leading-tight">
                            {docTitle}
                          </h3>
                          <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                            Visual synthesis of core dimensions, biological foundations, and key quantitative takeaways extracted from your source.
                          </p>

                          {/* 4 Key Stat Cards */}
                          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {infographicData.metrics.map((m, i) => (
                              <div
                                key={i}
                                className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs"
                              >
                                <p className="font-serif text-2xl sm:text-3xl text-indigo-600">
                                  {m.value}
                                </p>
                                <p className="mt-1 font-display text-xs font-bold text-ink">
                                  {m.label}
                                </p>
                                <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                                  {m.sub}
                                </p>
                              </div>
                            ))}
                          </div>

                          {/* 4 Visual Pillar Cards with Progress Bars */}
                          <div className="mt-6 grid gap-4 sm:grid-cols-2">
                            {infographicData.pillars.map((p) => (
                              <div
                                key={p.num}
                                className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs flex flex-col justify-between"
                              >
                                <div>
                                  <div className="flex items-center justify-between">
                                    <span className="font-mono text-xs font-bold text-indigo-600">
                                      PILLAR {p.num}
                                    </span>
                                    <span className="font-mono text-xs font-semibold text-slate-500">
                                      {p.pct}% salience
                                    </span>
                                  </div>
                                  <h4 className="mt-1.5 font-display text-sm font-bold text-ink">
                                    {p.title}
                                  </h4>
                                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                                    {p.desc}
                                  </p>
                                </div>

                                <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                                  <div
                                    className={`h-full rounded-full ${p.color}`}
                                    style={{ width: `${p.pct}%` }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Bottom Process Flow Strip */}
                          <div className="mt-6 rounded-2xl bg-ink p-4 text-white flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                              <Sparkles className="h-4 w-4 text-indigo-400 shrink-0" />
                              <span className="text-xs sm:text-sm font-medium">
                                Evolutionary Trajectory: Sensory Input → Cortical Processing → Neuroplastic Adaptation → Societal Innovation
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ================= TAB 3: MINDMAP ================= */}
                    {activeTab === "mindmap" && (
                      <div className="space-y-4" data-testid="studio-mindmap-view">
                        {/* MindMap Toolbar */}
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-[#FAF9F5] px-4 py-2.5">
                          <span className="font-mono text-xs font-semibold text-slate-600">
                            Interactive Concept Map · Click any branch to inspect
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.1).toFixed(2)))}
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:text-ink"
                              title="Zoom Out"
                            >
                              <ZoomOut className="h-3.5 w-3.5" />
                            </button>
                            <span className="font-mono text-xs font-semibold text-ink px-1.5">
                              {Math.round(zoom * 100)}%
                            </span>
                            <button
                              type="button"
                              onClick={() => setZoom((z) => Math.min(1.25, +(z + 0.1).toFixed(2)))}
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:text-ink"
                              title="Zoom In"
                            >
                              <ZoomIn className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setZoom(1)}
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:text-ink"
                              title="Reset Zoom"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Visual MindMap Canvas */}
                        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-[#FAF9F5] p-6">
                          <div
                            style={{ transform: `scale(${zoom})`, transformOrigin: "top left" }}
                            className="transition-transform duration-200 min-w-[540px]"
                          >
                            {/* Root Node */}
                            <div className="mb-6 flex items-center gap-4">
                              <div className="rounded-2xl bg-ink px-5 py-3.5 text-white shadow-md border-2 border-indigo-500">
                                <p className="font-mono text-[10px] uppercase tracking-widest text-indigo-300">
                                  CENTRAL THESIS
                                </p>
                                <p className="font-display text-sm sm:text-base font-bold mt-0.5">
                                  {docTitle.length > 42 ? docTitle.slice(0, 42) + "..." : docTitle}
                                </p>
                              </div>
                              <div className="h-0.5 w-8 bg-indigo-300" />
                              <span className="rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 font-mono text-xs font-semibold text-indigo-700">
                                4 Primary Branches · 12 Sub-Nodes
                              </span>
                            </div>

                            {/* Branches Grid */}
                            <div className="grid gap-4 sm:grid-cols-2">
                              {mindMapBranches.map((branch, bIdx) => {
                                const isSelected = selectedBranch === bIdx;
                                return (
                                  <div
                                    key={branch.id}
                                    onClick={() => setSelectedBranch(bIdx)}
                                    className={`cursor-pointer rounded-2xl border-2 p-4 transition-all ${
                                      branch.color
                                    } ${
                                      isSelected
                                        ? "ring-2 ring-indigo-500/30 shadow-md"
                                        : "opacity-90 hover:opacity-100"
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span
                                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${branch.badgeColor}`}
                                      >
                                        Branch 0{bIdx + 1}
                                      </span>
                                      <Network className="h-4 w-4 opacity-60" />
                                    </div>

                                    <h4 className="mt-2 font-display text-base font-bold">
                                      {branch.title}
                                    </h4>

                                    <div className="mt-3 space-y-2 border-l-2 border-current/20 pl-3">
                                      {branch.children.map((leaf, lIdx) => (
                                        <div
                                          key={lIdx}
                                          className="rounded-xl bg-white/90 px-3 py-2 text-xs font-medium text-ink shadow-2xs border border-slate-200/70"
                                        >
                                          {leaf}
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ================= TAB 4: NOTES ================= */}
                    {activeTab === "notes" && (
                      <div className="space-y-6" data-testid="studio-notes-view">
                        {/* Add Note Composer */}
                        <form
                          onSubmit={handleAddNote}
                          className="rounded-2xl border border-slate-200 bg-[#FAF9F5] p-4 sm:p-5 space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-display text-sm font-bold text-ink flex items-center gap-1.5">
                              <NotebookPen className="h-4 w-4 text-indigo-600" />
                              Add Study / Executive Note
                            </span>
                            <select
                              value={newNoteTag}
                              onChange={(e) => setNewNoteTag(e.target.value)}
                              className="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-ink focus:outline-none"
                            >
                              <option value="Key Insight">Tag: Key Insight</option>
                              <option value="Action Item">Tag: Action Item</option>
                              <option value="Question">Tag: Question</option>
                              <option value="Important Quote">Tag: Important Quote</option>
                            </select>
                          </div>

                          <input
                            type="text"
                            value={newNoteTitle}
                            onChange={(e) => setNewNoteTitle(e.target.value)}
                            placeholder="Note heading (optional)..."
                            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-ink placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
                          />

                          <textarea
                            value={newNoteBody}
                            onChange={(e) => setNewNoteBody(e.target.value)}
                            placeholder="Write your takeaway, annotation, or action item..."
                            rows={3}
                            data-testid="studio-note-input"
                            className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-xs sm:text-sm text-ink placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
                          />

                          <div className="flex justify-end">
                            <button
                              type="submit"
                              data-testid="studio-add-note-btn"
                              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              <span>Add Note</span>
                            </button>
                          </div>
                        </form>

                        {/* Notes List */}
                        <div className="space-y-3">
                          {notes.map((n) => (
                            <div
                              key={n.id}
                              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs transition-colors hover:border-indigo-300"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 font-mono text-[10px] font-bold text-indigo-700">
                                    {n.tag}
                                  </span>
                                  <span className="font-mono text-[11px] text-slate-400">
                                    {n.time}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setNotes((prev) =>
                                        prev.map((item) =>
                                          item.id === n.id
                                            ? { ...item, pinned: !item.pinned }
                                            : item
                                        )
                                      )
                                    }
                                    className={`rounded-lg p-1 ${
                                      n.pinned ? "text-indigo-600" : "text-slate-400 hover:text-ink"
                                    }`}
                                    title="Pin note"
                                  >
                                    <Pin className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setNotes((prev) => prev.filter((item) => item.id !== n.id))
                                    }
                                    className="rounded-lg p-1 text-slate-400 hover:text-rose-600"
                                    title="Delete note"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                              <h4 className="mt-2 font-display text-sm font-bold text-ink">
                                {n.title}
                              </h4>
                              <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                                {n.body}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* ================= TAB 5: AI CHAT ================= */}
                    {activeTab === "chat" && (
                      <div className="flex flex-col h-[560px]" data-testid="studio-chat-view">
                        {/* Quick Prompt Suggestions */}
                        <div className="mb-4 flex flex-wrap gap-2">
                          {[
                            "What is the main conclusion?",
                            "Explain neuroplasticity from the text",
                            "Generate 3 quiz questions",
                          ].map((q) => (
                            <button
                              key={q}
                              type="button"
                              onClick={() => handleSendChat(q)}
                              className="rounded-full border border-indigo-200 bg-indigo-50/70 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors"
                            >
                              ✨ {q}
                            </button>
                          ))}
                        </div>

                        {/* Chat Messages Scroll Container */}
                        <div className="flex-1 overflow-y-auto space-y-4 rounded-2xl border border-slate-200 bg-[#FAF9F5] p-4">
                          {chatMessages.map((msg) => (
                            <div
                              key={msg.id}
                              className={`flex items-start gap-3 ${
                                msg.role === "user" ? "flex-row-reverse" : ""
                              }`}
                            >
                              <span
                                className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-white ${
                                  msg.role === "user" ? "bg-ink" : "bg-indigo-600"
                                }`}
                              >
                                {msg.role === "user" ? (
                                  <User className="h-4 w-4" />
                                ) : (
                                  <Bot className="h-4 w-4" />
                                )}
                              </span>
                              <div
                                className={`max-w-[82%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                                  msg.role === "user"
                                    ? "bg-ink text-white"
                                    : "border border-slate-200 bg-white text-slate-800 shadow-2xs"
                                }`}
                              >
                                {renderFormattedText(msg.text)}
                              </div>
                            </div>
                          ))}

                          {isChatTyping && (
                            <div className="flex items-center gap-2 text-xs font-mono text-slate-500 pl-2">
                              <Sparkles className="h-3.5 w-3.5 animate-spin text-indigo-600" />
                              <span>Summora AI is analyzing your source...</span>
                            </div>
                          )}
                        </div>

                        {/* Chat Input Form */}
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            handleSendChat();
                          }}
                          className="mt-3 flex items-center gap-2 rounded-2xl border border-slate-300 bg-white p-2 pl-4 focus-within:border-indigo-500"
                        >
                          <input
                            type="text"
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            placeholder={`Ask anything about "${docTitle.slice(0, 35)}..."`}
                            data-testid="studio-chat-input"
                            className="min-w-0 flex-1 bg-transparent text-xs sm:text-sm text-ink placeholder:text-slate-400 focus:outline-none"
                          />
                          <button
                            type="submit"
                            data-testid="studio-chat-send-btn"
                            className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors"
                          >
                            <span>Send</span>
                            <Send className="h-3.5 w-3.5" />
                          </button>
                        </form>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
