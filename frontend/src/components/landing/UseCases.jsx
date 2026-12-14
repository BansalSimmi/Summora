import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check } from "lucide-react";
import { Reveal, Eyebrow, ease } from "./Reveal";

const cases = [
  { id: "students", label: "Students", img: "https://images.unsplash.com/photo-1501504905252-473c47e087f8?auto=format&fit=crop&w=1200&q=80",
    title: "Revise a semester in an evening.", points: ["Lecture videos into timestamped notes", "Textbook PDFs into chapter summaries", "Slides into revision bullet points"] },
  { id: "professionals", label: "Professionals", img: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80",
    title: "Walk into every meeting prepared.", points: ["Reports and Word docs into key decisions", "Meeting audio into action items", "Webpages and articles into briefings"] },
  { id: "creators", label: "Creators", img: "https://images.unsplash.com/photo-1742646817006-68d1e5f95edb?auto=format&fit=crop&w=1200&q=80",
    title: "Research faster, publish sooner.", points: ["YouTube videos into transcripts and FAQs", "Podcasts into show notes", "Screenshots into editable text"] },
];

export const UseCases = () => {
  const [active, setActive] = useState(cases[0].id);
  const c = cases.find((x) => x.id === active);
  return (
    <section id="use-cases" className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-36" data-testid="use-cases-section">
      <Reveal>
        <Eyebrow>Built for people who read for a living</Eyebrow>
        <h2 className="mt-5 max-w-3xl font-display text-4xl font-bold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl lg:text-6xl">One workspace, <span className="font-serif font-normal italic text-indigo-600">every role.</span></h2>
      </Reveal>
      <div className="mt-12 flex flex-wrap gap-2" role="tablist">
        {cases.map((x) => (
          <button key={x.id} onClick={() => setActive(x.id)} data-testid={`use-case-tab-${x.id}`} className={`relative rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${active === x.id ? "text-white" : "text-slate-600 hover:text-ink"}`}>
            {active === x.id && <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ duration: 0.5, ease }} />}
            <span className="relative">{x.label}</span>
          </button>
        ))}
      </div>
      <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] bg-slate-200 lg:col-span-7">
          <AnimatePresence initial={false}>
            <motion.img key={c.id} src={c.img} alt={c.label} initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9, ease }} className="absolute inset-0 h-full w-full object-cover" data-testid="use-case-image" />
          </AnimatePresence>
        </div>
        <div className="flex flex-col justify-center lg:col-span-5">
          <motion.div key={c.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>
            <h3 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl" data-testid="use-case-title">{c.title}</h3>
            <ul className="mt-8 space-y-4">
              {c.points.map((p) => (
                <li key={p} className="flex items-start gap-3 border-b border-slate-900/10 pb-4 text-slate-700">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-500"><Check className="h-3 w-3 text-white" /></span>{p}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
