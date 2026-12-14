import { useParams, Link, Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowDown, ArrowUpRight } from "lucide-react";
import { Seo } from "../components/Seo";
import { tools, getTool } from "../components/landing/tools";
import { previews } from "../components/landing/Previews";
import { Reveal, Eyebrow, ease } from "../components/landing/Reveal";
import { Workflow } from "../components/landing/Workflow";
import { Cta } from "../components/landing/Cta";
import { TextSummarizerWorkspace } from "../components/workspace/TextSummarizerWorkspace";
import { ToolDedicatedWorkspace } from "../components/workspace/ToolDedicatedWorkspace";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../components/ui/accordion";

const Line = ({ children, i, cls = "" }) => (
  <span className="block overflow-hidden pb-[0.08em]">
    <motion.span className={`block ${cls}`} initial={{ y: "110%" }} animate={{ y: "0%" }} transition={{ duration: 1, delay: 0.15 + i * 0.12, ease }}>{children}</motion.span>
  </span>
);

const ToolHero = ({ tool }) => {
  const P = previews[tool.preview];
  const words = tool.h1.split(" ");
  const last = words.pop();
  const isTextTool = tool.slug === "ai-text-summarizer";
  const targetAnchor = isTextTool ? "#text-workspace" : "#tool-workspace";

  return (
    <section className="relative overflow-hidden pb-12 pt-36 sm:pt-44" data-testid="tool-hero">
      <div className="pointer-events-none absolute inset-0 grid-bg" />
      <div className="relative mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <Link to="/#tools" data-testid="tool-back-link" className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-ink"><ArrowLeft className="h-4 w-4" /> All tools</Link>
          <h1 className="font-display text-[2.6rem] font-extrabold leading-[1.02] tracking-[-0.035em] text-ink sm:text-6xl lg:text-7xl" data-testid="tool-title">
            <Line i={0}>{words.join(" ")}</Line>
            <Line i={1} cls="font-serif font-normal italic text-indigo-600">{last}</Line>
          </h1>
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.8, ease }} className="mt-8 max-w-xl text-base leading-relaxed text-slate-600 md:text-lg">{tool.lede}</motion.p>
          
          <a
            href={targetAnchor}
            data-testid="tool-primary-cta"
            className="group mt-10 inline-flex items-center gap-2 rounded-full bg-ink px-7 py-4 text-sm font-semibold text-white transition-colors hover:bg-indigo-600"
          >
            Use the {tool.title} below
            <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-1" />
          </a>
        </div>
        <motion.div initial={{ opacity: 0, y: 30, rotate: -2 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ delay: 0.4, duration: 1.1, ease }} className="lg:col-span-5">
          <div className="rounded-[32px] border border-slate-300 bg-white p-8 shadow-[0_40px_80px_-40px_rgba(79,70,229,0.45)]">
            <div className="mb-8 flex items-center justify-between">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-ink text-white"><tool.icon className="h-5 w-5" /></span>
              <span className="rounded-full border border-slate-900/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-600">{tool.badge}</span>
            </div>
            <div className="group"><P /></div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

const Highlights = ({ tool }) => (
  <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-8" data-testid="tool-highlights">
    <Reveal><Eyebrow>What it handles</Eyebrow></Reveal>
    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {tool.highlights.map((h, i) => (
        <Reveal key={h.t} delay={i * 0.08}>
          <div className="h-full rounded-[24px] border border-slate-300 bg-white p-6 transition-shadow duration-500 hover:shadow-[0_24px_50px_-30px_rgba(79,70,229,0.5)]">
            <p className="font-mono text-xs text-slate-500">0{i + 1}</p>
            <h2 className="mt-3 font-display text-lg font-semibold text-ink">{h.t}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{h.d}</p>
          </div>
        </Reveal>
      ))}
    </div>
  </section>
);

const ToolFaq = ({ tool }) => (
  <section className="mx-auto grid max-w-7xl gap-10 px-5 py-24 sm:px-8 lg:grid-cols-12" data-testid="tool-faq">
    <Reveal className="lg:col-span-4"><Eyebrow>FAQ</Eyebrow><h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">About the {tool.title}</h2></Reveal>
    <Reveal className="lg:col-span-8">
      <Accordion type="single" collapsible defaultValue="q-0">
        {tool.faqs.map(([q, a], i) => (
          <AccordionItem key={q} value={`q-${i}`} className="border-slate-900/10">
            <AccordionTrigger data-testid={`tool-faq-trigger-${i}`} className="py-6 text-left font-display text-lg font-semibold text-ink hover:no-underline">{q}</AccordionTrigger>
            <AccordionContent className="pb-6 text-base text-slate-600">{a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Reveal>
  </section>
);

const Related = ({ tool }) => (
  <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-8" data-testid="tool-related">
    <Reveal><h2 className="font-display text-3xl font-bold tracking-tight text-ink">More summarizers</h2></Reveal>
    <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {tools.filter((t) => t.id !== tool.id).map((t) => (
        <Link key={t.id} to={`/tools/${t.slug}`} data-testid={`related-tool-${t.id}`} className="group flex items-center justify-between rounded-2xl border border-slate-300 bg-white px-5 py-4 transition-colors hover:border-indigo-500">
          <span className="flex items-center gap-3 text-sm font-semibold text-ink"><t.icon className="h-4 w-4 text-slate-500" />{t.title}</span>
          <ArrowUpRight className="h-4 w-4 text-slate-400 transition-[color,transform] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-indigo-600" />
        </Link>
      ))}
    </div>
  </section>
);

export default function ToolPage() {
  const { slug } = useParams();
  const tool = getTool(slug);
  if (!tool) return <Navigate to="/" replace />;
  const isTextTool = slug === "ai-text-summarizer";

  return (
    <main key={slug}>
      <Seo title={tool.metaTitle} description={tool.metaDesc} />
      <ToolHero tool={tool} />

      {/* Dedicated single-tool workspace directly on the current tool webpage */}
      <div className="pb-16 sm:pb-24">
        {isTextTool ? (
          <TextSummarizerWorkspace />
        ) : (
          <ToolDedicatedWorkspace tool={tool} />
        )}
      </div>

      <Highlights tool={tool} />
      <Workflow tool={tool} />
      <ToolFaq tool={tool} />
      <Related tool={tool} />
      <Cta />
    </main>
  );
}
