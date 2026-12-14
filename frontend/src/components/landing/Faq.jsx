import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../ui/accordion";
import { Reveal, Eyebrow } from "./Reveal";

const faqs = [
  ["Which file types can Summora summarize?", "Plain text, Word (.doc/.docx), PDF, PowerPoint, YouTube links, local video files, images and scans, audio files like MP3 and WAV, articles, and any public webpage URL."],
  ["Do I need an account to summarize a YouTube video?", "No. Paste a YouTube link and get a transcript, bullet points, a mind map and FAQs without logging in."],
  ["Does it understand tables, charts and images?", "Yes. The Word, PDF and PPT summarizers read tables, charts, images, titles and slide hierarchy so the summary reflects the real structure of the file."],
  ["Can it translate video and audio?", "The video summarizer can transcribe, summarize and translate local videos, so you can read the key points in another language."],
  ["Is the article summarizer free?", "Yes. The article summarizer is free to use online for articles, papers and documents."],
];

export const Faq = () => (
  <section id="faq" className="mx-auto grid max-w-7xl gap-12 px-5 py-24 sm:px-8 lg:grid-cols-12 lg:py-36" data-testid="faq-section">
    <Reveal className="lg:col-span-4">
      <Eyebrow>FAQ</Eyebrow>
      <h2 className="mt-5 font-display text-4xl font-bold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl">Questions, <span className="font-serif font-normal italic text-indigo-600">answered briefly.</span></h2>
    </Reveal>
    <Reveal delay={0.1} className="lg:col-span-8">
      <Accordion type="single" collapsible defaultValue="item-0">
        {faqs.map(([q, a], i) => (
          <AccordionItem key={q} value={`item-${i}`} className="border-slate-900/10">
            <AccordionTrigger data-testid={`faq-trigger-${i}`} className="py-6 text-left font-display text-lg font-semibold text-ink hover:no-underline sm:text-xl">{q}</AccordionTrigger>
            <AccordionContent className="pb-6 text-base leading-relaxed text-slate-600">{a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Reveal>
  </section>
);
