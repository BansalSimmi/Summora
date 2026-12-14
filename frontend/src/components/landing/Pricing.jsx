import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Minus } from "lucide-react";
import { tools } from "./tools";
import { Reveal, Eyebrow, ease } from "./Reveal";

// Placeholder prices and limits — edit to match your real plans
const PRO_PRICE = { monthly: "[$12]", yearly: "[$9]" };
const limits = {
  text: ["5,000 words", "Unlimited"], youtube: ["Unlimited", "Unlimited"], word: ["3 files / day", "Unlimited"],
  pdf: ["3 files / day · 20 pages", "Unlimited · 500 pages"], ppt: ["3 files / day", "Unlimited"], video: ["10 min / video", "3 hours / video"],
  image: ["5 images / day", "Unlimited"], audio: ["15 min / file", "5 hours / file"], article: ["Unlimited", "Unlimited"], url: ["10 links / day", "Unlimited"],
};
const extras = [["Mind maps & FAQs", true, true], ["Translation", false, true], ["Export to Word & PDF", false, true], ["Summary history", false, true]];

const PlanCard = ({ name, price, note, feats, cta, featured, testid }) => (
  <motion.div whileHover={{ y: -6 }} transition={{ duration: 0.4, ease }} className={`relative flex flex-col rounded-[28px] p-8 sm:p-10 ${featured ? "bg-ink text-white" : "border border-slate-900/10 bg-white text-ink"}`} data-testid={testid}>
    {featured && <span className="absolute right-6 top-6 rounded-full bg-indigo-500 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-white">Most popular</span>}
    <p className="font-display text-xl font-semibold">{name}</p>
    <p className="mt-6 font-display text-5xl font-bold tracking-tight sm:text-6xl">{price}<span className={`ml-1 text-base font-medium ${featured ? "text-slate-300" : "text-slate-600"}`}>/ month</span></p>
    <p className={`mt-2 text-sm ${featured ? "text-slate-300" : "text-slate-600"}`}>{note}</p>
    <ul className="mt-8 flex-1 space-y-3">
      {feats.map((f) => <li key={f} className="flex items-start gap-3 text-sm"><Check className={`mt-0.5 h-4 w-4 shrink-0 ${featured ? "text-indigo-300" : "text-emerald-600"}`} />{f}</li>)}
    </ul>
    <a href="#cta" data-testid={`${testid}-cta`} className={`mt-10 rounded-full py-3.5 text-center text-sm font-semibold transition-colors ${featured ? "bg-white text-ink hover:bg-indigo-100" : "bg-ink text-white hover:bg-indigo-600"}`}>{cta}</a>
  </motion.div>
);

const Cell = ({ v, dark }) => (typeof v === "boolean"
  ? (v ? <Check className="h-4 w-4 text-emerald-600" /> : <Minus className="h-4 w-4 text-slate-400" />)
  : <span className={dark ? "font-semibold text-ink" : "text-slate-600"}>{v}</span>);

const Compare = () => (
  <div className="mt-16 overflow-hidden rounded-[28px] border border-slate-900/10 bg-white" data-testid="pricing-compare-table">
    <div className="grid grid-cols-[1.3fr_1fr_1fr] gap-3 border-b border-slate-900/10 bg-[#F3F2EC] px-5 py-4 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-600 sm:px-8">
      <span>Tool limits</span><span>Free</span><span>Pro</span>
    </div>
    {tools.map((t) => (
      <div key={t.id} className="grid grid-cols-[1.3fr_1fr_1fr] items-center gap-3 border-b border-slate-900/5 px-5 py-4 text-xs transition-colors hover:bg-indigo-50/40 sm:px-8 sm:text-sm">
        <span className="flex items-center gap-2 font-medium text-ink"><t.icon className="hidden h-4 w-4 text-slate-500 sm:block" />{t.title}</span>
        <Cell v={limits[t.id][0]} /><Cell v={limits[t.id][1]} dark />
      </div>
    ))}
    {extras.map(([n, f, p]) => (
      <div key={n} className="grid grid-cols-[1.3fr_1fr_1fr] items-center gap-3 border-b border-slate-900/5 px-5 py-4 text-xs last:border-0 sm:px-8 sm:text-sm">
        <span className="font-medium text-ink">{n}</span><Cell v={f} /><Cell v={p} />
      </div>
    ))}
  </div>
);

export const Pricing = () => {
  const [cycle, setCycle] = useState("monthly");
  return (
    <section id="pricing" className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-36" data-testid="pricing-section">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <Reveal>
          <Eyebrow>Pricing</Eyebrow>
          <h2 className="mt-5 max-w-2xl font-display text-4xl font-bold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl lg:text-6xl">Start free. <span className="font-serif font-normal italic text-indigo-600">Go Pro</span> when you read more.</h2>
        </Reveal>
        <div className="flex rounded-full border border-slate-900/10 bg-white p-1" data-testid="pricing-cycle-toggle">
          {["monthly", "yearly"].map((c) => (
            <button key={c} onClick={() => setCycle(c)} data-testid={`pricing-cycle-${c}`} className={`relative rounded-full px-5 py-2 text-sm font-semibold capitalize transition-colors ${cycle === c ? "text-white" : "text-slate-600"}`}>
              {cycle === c && <motion.span layoutId="cycle-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ duration: 0.4, ease }} />}
              <span className="relative">{c}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="mt-14 grid gap-5 md:grid-cols-2">
        <Reveal><PlanCard testid="plan-free" name="Free" price="$0" note="For quick, everyday summaries." cta="Start for free" feats={["All 10 summarizers", "Daily usage limits", "YouTube & article summaries with no limits", "No credit card needed"]} /></Reveal>
        <Reveal delay={0.1}><PlanCard testid="plan-pro" featured name="Pro" price={PRO_PRICE[cycle]} note={cycle === "yearly" ? "Billed yearly." : "Billed monthly. Cancel anytime."} cta="Upgrade to Pro" feats={["Unlimited files and links", "Longer videos, audio and PDFs", "Translation and exports", "Saved summary history"]} /></Reveal>
      </div>
      <Reveal><Compare /></Reveal>
    </section>
  );
};
