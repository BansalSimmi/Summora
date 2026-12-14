import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { FileText, Sparkles } from "lucide-react";
import { Eyebrow } from "./Reveal";

const paras = [
  { key: false, t: "This report reviews the company's performance across all regions during the fiscal year, covering revenue, operating costs, customer growth and the outlook for the coming quarters." },
  { key: true, t: "Total revenue grew 38% year over year, driven mainly by expansion in the Asia-Pacific market." },
  { key: false, t: "Regional teams contributed differently to this result, and section two provides a breakdown of each market alongside notes from local leadership on hiring and partnerships." },
  { key: false, t: "Operating costs rose in line with headcount. Office consolidation in two cities offset part of the increase, as described in the appendix tables." },
  { key: true, t: "Three supply-chain risks are flagged for review, all tied to a single vendor." },
  { key: false, t: "Customer satisfaction surveys were conducted twice during the year with broadly consistent results across segments and channels." },
  { key: true, t: "Recommended action: renegotiate the vendor contract before the end of Q3." },
];
const bullets = ["Revenue +38% YoY, led by Asia-Pacific", "3 supply-chain risks, one vendor", "Renegotiate vendor contract before Q3"];

const Para = ({ p, i, progress }) => {
  const hl = useTransform(progress, [0.08 + i * 0.02, 0.3 + i * 0.02], ["0%", "100%"]);
  const fade = useTransform(progress, [0.32, 0.55], [1, 0.12]);
  const blur = useTransform(progress, [0.32, 0.55], ["blur(0px)", "blur(2px)"]);
  if (p.key) {
    return (
      <p className="relative text-sm leading-relaxed text-ink sm:text-[15px]">
        <motion.span style={{ width: hl }} className="absolute inset-y-0 left-0 -z-0 rounded bg-indigo-100" />
        <span className="relative font-medium">{p.t}</span>
      </p>
    );
  }
  return <motion.p style={{ opacity: fade, filter: blur }} className="text-sm leading-relaxed text-slate-600 sm:text-[15px]">{p.t}</motion.p>;
};

const Bullet = ({ b, i, progress }) => {
  const s = 0.55 + i * 0.08;
  const o = useTransform(progress, [s, s + 0.08], [0, 1]);
  const x = useTransform(progress, [s, s + 0.08], [-24, 0]);
  return (
    <motion.li style={{ opacity: o, x }} className="flex items-start gap-3 border-b border-white/10 py-2.5 text-sm text-white sm:py-3 sm:text-base">
      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-300" />{b}
    </motion.li>
  );
};

export const BeforeAfter = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const words = useTransform(scrollYProgress, [0.3, 0.85], [2431, 142]);
  const wordText = useTransform(words, (v) => Math.round(v).toLocaleString());
  const docScale = useTransform(scrollYProgress, [0.35, 0.8], [1, 0.92]);
  const cardO = useTransform(scrollYProgress, [0.45, 0.58], [0.35, 1]);
  const cardY = useTransform(scrollYProgress, [0.45, 0.6], [30, 0]);
  const bar = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section ref={ref} className="relative h-[260vh] bg-[#F3F2EC]" data-testid="before-after-section">
      <div className="sticky top-0 flex min-h-screen flex-col justify-start overflow-hidden pb-10 pt-24 lg:justify-center lg:py-24">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3 lg:mb-12">
            <div>
              <Eyebrow>Before / After · keep scrolling</Eyebrow>
              <h2 className="mt-4 font-display text-3xl font-bold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl">Watch a report <span className="font-serif font-normal italic text-indigo-600">shrink.</span></h2>
            </div>
            <div className="text-right" data-testid="before-after-word-count">
              <p className="font-display text-4xl font-bold tabular-nums text-ink sm:text-6xl"><motion.span>{wordText}</motion.span></p>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-slate-600">words to read</p>
            </div>
          </div>
          <div className="grid items-center gap-5 lg:grid-cols-12 lg:gap-8">
            <motion.div style={{ scale: docScale }} className="origin-left rounded-[28px] border border-slate-900/10 bg-white p-5 shadow-sm sm:p-8 lg:col-span-7" data-testid="before-after-document">
              <div className="mb-4 flex items-center gap-2 font-mono text-xs text-slate-600"><FileText className="h-4 w-4" /> annual-report-2026.pdf · 42 pages</div>
              <div className="max-h-[26vh] space-y-3 overflow-hidden lg:max-h-none">
                {paras.map((p, i) => <Para key={i} p={p} i={i} progress={scrollYProgress} />)}
              </div>
            </motion.div>
            <motion.div style={{ opacity: cardO, y: cardY }} className="rounded-[28px] bg-ink p-6 sm:p-8 lg:col-span-5" data-testid="before-after-summary">
              <div className="mb-3 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-indigo-300"><Sparkles className="h-4 w-4" /> Summora summary</div>
              <ul>{bullets.map((b, i) => <Bullet key={b} b={b} i={i} progress={scrollYProgress} />)}</ul>
            </motion.div>
          </div>
          <div className="mt-8 h-px w-full bg-slate-900/10"><motion.div style={{ width: bar }} className="h-px bg-indigo-600" /></div>
        </div>
      </div>
    </section>
  );
};
