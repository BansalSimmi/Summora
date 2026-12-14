import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useSpring, useTransform, useScroll } from "framer-motion";
import { ArrowRight, Sparkles, Check } from "lucide-react";
import { ease } from "./Reveal";

const HERO_IMG = "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1400&q=80";
const lines = [
  { text: "Read less.", cls: "text-ink" },
  { text: "Know more.", cls: "font-serif italic font-normal text-indigo-600" },
  { text: "Summarize anything.", cls: "text-ink" },
];

const MaskLine = ({ children, i, cls }) => (
  <span className="block overflow-hidden pb-[0.08em]">
    <motion.span
      className={`block ${cls}`}
      initial={{ y: "110%" }}
      animate={{ y: "0%" }}
      transition={{ duration: 1.1, delay: 0.25 + i * 0.14, ease }}
    >
      {children}
    </motion.span>
  </span>
);

const SummaryCard = () => (
  <div className="absolute -bottom-8 left-3 w-[85%] rounded-2xl border border-slate-900/10 bg-white/90 p-5 shadow-[0_30px_60px_-20px_rgba(15,23,42,0.35)] backdrop-blur-xl sm:-left-10 sm:w-[70%]" style={{ transform: "translateZ(60px)" }} data-testid="hero-summary-card">
    <div className="mb-3 flex items-center justify-between">
      <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-indigo-600">Summary · 42 pages → 6 lines</span>
      <span className="grid h-6 w-6 place-items-center rounded-full bg-emerald-500"><Check className="h-3.5 w-3.5 text-white" /></span>
    </div>
    {["Revenue grew 38% YoY, led by APAC", "Three risks flagged in section 4.2", "Action: renew vendor contract by Q3"].map((t, i) => (
      <motion.div key={t} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.4 + i * 0.15, duration: 0.6, ease }} className="flex items-start gap-2 py-1 text-sm text-slate-700">
        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-600" />{t}
      </motion.div>
    ))}
  </div>
);

export const Hero = () => {
  const ref = useRef(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), { stiffness: 120, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), { stiffness: 120, damping: 18 });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -60]);

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  return (
    <section id="top" ref={ref} className="relative overflow-hidden pb-20 pt-36 sm:pt-44 lg:pb-32" data-testid="hero-section">
      <div className="pointer-events-none absolute inset-0 grid-bg" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10">
        <motion.div style={{ y: textY }} className="lg:col-span-7">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }} className="mb-8 inline-flex items-center gap-2 rounded-full border border-slate-900/10 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" /> 10 summarizers · one calm workspace
          </motion.div>
          <h1 className="font-display text-[2.75rem] font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-6xl lg:text-[5.4rem]" data-testid="hero-title">
            {lines.map((l, i) => <MaskLine key={l.text} i={i} cls={l.cls}>{l.text}</MaskLine>)}
          </h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85, duration: 0.9, ease }} className="mt-8 max-w-xl text-base leading-relaxed text-slate-600 md:text-lg">
            Summora turns text, Word docs, PDFs, slides, YouTube links, videos, images, audio, articles and web pages into structured, reliable summaries — in seconds.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.9, ease }} className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              to="/workspace"
              data-testid="hero-primary-cta"
              className="group inline-flex items-center gap-2 rounded-full bg-ink px-7 py-4 text-sm font-semibold text-white shadow-[0_14px_30px_-12px_rgba(79,70,229,0.6)] transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-indigo-600"
            >
              Summarize at one place <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <a href="#tools" data-testid="hero-secondary-cta" className="link-underline text-sm font-semibold text-ink">Explore all 10 tools</a>
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2, duration: 1 }} className="mt-14 flex gap-10 border-t border-slate-900/10 pt-6">
            {[["10", "input formats"], ["~8s", "average summary"], ["No login", "for YouTube"]].map(([a, b]) => (
              <div key={b}><p className="font-display text-2xl font-bold text-ink">{a}</p><p className="text-xs text-slate-600">{b}</p></div>
            ))}
          </motion.div>
        </motion.div>

        <div className="relative lg:col-span-5" style={{ perspective: 1200 }} onMouseMove={onMove} onMouseLeave={() => { mx.set(0); my.set(0); }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.4, delay: 0.4, ease }}
            style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
            className="relative mx-auto aspect-[4/5] w-full max-w-md"
          >
            <motion.div initial={{ clipPath: "inset(14% 14% 14% 14% round 28px)" }} animate={{ clipPath: "inset(0% 0% 0% 0% round 28px)" }} transition={{ duration: 1.4, delay: 0.4, ease }} className="absolute inset-0 overflow-hidden rounded-[28px] bg-slate-200 spotlight">
              <motion.img style={{ y: imgY, scale: 1.2 }} src={HERO_IMG} alt="Laptop and notes on a calm desk" className="h-full w-full object-cover" data-testid="hero-image" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/50 via-transparent to-transparent" />
            </motion.div>
            <div className="absolute right-5 top-5 rounded-full bg-white/90 px-3 py-1.5 font-mono text-[11px] font-semibold text-ink backdrop-blur" style={{ transform: "translateZ(40px)" }}>
              quarterly-report.pdf
            </div>
            <SummaryCard />
          </motion.div>
        </div>
      </div>
    </section>
  );
};
