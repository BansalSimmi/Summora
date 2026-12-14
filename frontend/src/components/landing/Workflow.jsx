import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Upload, Cpu, ListChecks } from "lucide-react";
import { Reveal, Eyebrow } from "./Reveal";

const defaultSteps = [
  { icon: Upload, title: "Drop it in", text: "Paste text or a link, or upload a Word doc, PDF, slide deck, video, image or audio file." },
  { icon: Cpu, title: "Summora reads it", text: "Our AI maps the structure — headings, tables, charts, slides, speakers — before it condenses anything." },
  { icon: ListChecks, title: "Get the essence", text: "Bullet points, key data, transcripts, mind maps and FAQs. Copy, export or translate in one click." },
];

export const Workflow = ({ tool }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 60%"] });
  const width = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  const config = tool?.howItWorks;
  const eyebrowText = config?.eyebrow || "How it works";
  const headingPrefix = config?.headingPrefix || "Three steps from";
  const headingAccent = config?.headingAccent || "overwhelm";
  const headingSuffix = config?.headingSuffix || "to clarity.";
  const activeSteps = config?.steps || defaultSteps;

  return (
    <section id="how" ref={ref} className="bg-ink py-24 text-white lg:py-36" data-testid="workflow-section">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <Eyebrow className="!text-indigo-300">{eyebrowText}</Eyebrow>
          <h2 className="mt-5 max-w-3xl font-display text-4xl font-bold leading-[1.05] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
            {headingPrefix}{" "}
            <span className="font-serif font-normal italic text-indigo-300">{headingAccent}</span>{" "}
            {headingSuffix}
          </h2>
        </Reveal>
        <div className="relative mt-20">
          <div className="absolute left-0 right-0 top-6 hidden h-px bg-white/15 md:block">
            <motion.div style={{ width }} className="h-px bg-indigo-400" />
          </div>
          <div className="grid gap-12 md:grid-cols-3 md:gap-10">
            {activeSteps.map((s, i) => {
              const StepIcon = s.icon;
              return (
                <Reveal key={s.title} delay={i * 0.12}>
                  <div data-testid={`workflow-step-${i + 1}`}>
                    <span className="relative grid h-12 w-12 place-items-center rounded-full border border-white/20 bg-ink text-indigo-300">
                      <StepIcon className="h-5 w-5" />
                    </span>
                    <p className="mt-8 font-mono text-xs text-slate-400">STEP 0{i + 1}</p>
                    <h3 className="mt-2 font-display text-2xl font-semibold">{s.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-300">{s.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
