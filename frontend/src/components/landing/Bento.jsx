import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { tools } from "./tools";
import { previews } from "./Previews";
import { Reveal, Eyebrow, ease } from "./Reveal";

const MLink = motion.create(Link);

const Card = ({ t, i }) => {
  const P = previews[t.preview];
  const Icon = t.icon;
  return (
    <MLink
      to={`/tools/${t.slug}`}
      data-testid={`tool-card-${t.id}`}
      initial={{ opacity: 0.001, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.8, delay: (i % 3) * 0.08, ease }}
      whileHover={{ y: -6 }}
      className={`group relative col-span-12 flex flex-col justify-between gap-8 overflow-hidden rounded-[28px] border border-slate-300 bg-white p-6 shadow-sm transition-[border-color,box-shadow,transform] duration-300 hover:border-indigo-500 hover:shadow-[0_30px_60px_-30px_rgba(79,70,229,0.45)] sm:p-8 ${t.span}`}
    >
      <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-indigo-400/0 blur-3xl transition-colors duration-700 group-hover:bg-indigo-400/20" />
      <div className="relative">
        <div className="mb-6 flex items-center justify-between">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#F3F2EC] text-ink transition-colors duration-500 group-hover:bg-ink group-hover:text-white"><Icon className="h-5 w-5" /></span>
          <span className="flex items-center gap-2">
            <span className="rounded-full border border-slate-900/10 px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-600">{t.badge}</span>
            <ArrowUpRight className="h-5 w-5 text-slate-400 transition-[color,transform] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-indigo-600" />
          </span>
        </div>
        <p className="mb-1 font-mono text-xs text-slate-500">{String(i + 1).padStart(2, "0")}</p>
        <h3 className="font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl">{t.title}</h3>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-600">{t.desc}</p>
      </div>
      <div className="relative"><P /></div>
    </MLink>
  );
};

export const Bento = () => (
  <section id="tools" className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-36" data-testid="tools-section">
    <div className="mb-16 grid gap-8 lg:grid-cols-12 lg:items-end">
      <Reveal className="lg:col-span-7">
        <Eyebrow>The toolkit · 10 summarizers</Eyebrow>
        <h2 className="mt-5 font-display text-4xl font-bold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl lg:text-6xl">
          Every format you read, <span className="font-serif font-normal italic text-indigo-600">distilled.</span>
        </h2>
      </Reveal>
      <Reveal delay={0.1} className="lg:col-span-5">
        <p className="text-base leading-relaxed text-slate-600 md:text-lg">From a 300-page PDF to a two-hour lecture recording — drop it in, get the essence out. Same clean output, whatever the source.</p>
      </Reveal>
    </div>
    <div className="grid grid-cols-12 gap-4 sm:gap-5">
      {tools.map((t, i) => <Card key={t.id} t={t} i={i} />)}
    </div>
  </section>
);
