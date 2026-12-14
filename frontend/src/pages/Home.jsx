import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Seo } from "../components/Seo";
import { Hero } from "../components/landing/Hero";
import { Marquee } from "../components/landing/Marquee";
import { Bento } from "../components/landing/Bento";
import { BeforeAfter } from "../components/landing/BeforeAfter";
import { Workflow } from "../components/landing/Workflow";
import { UseCases } from "../components/landing/UseCases";
import { Pricing } from "../components/landing/Pricing";
import { Faq } from "../components/landing/Faq";
import { Cta } from "../components/landing/Cta";

export default function Home() {
  const { hash, key } = useLocation();
  useEffect(() => {
    if (!hash) return undefined;
    const t = setTimeout(() => window.lenis?.scrollTo(hash, { offset: -90 }), 120);
    return () => clearTimeout(t);
  }, [hash, key]);

  return (
    <main>
      <Seo
        title="Summora — AI Summarizer for Text, PDF, Video & More"
        description="Summarize text, Word docs, PDFs, PowerPoint, YouTube, videos, images, audio, articles and webpages with AI. Ten summarizers in one clean workspace."
      />
      <Hero />
      <Marquee />
      <Bento />
      <BeforeAfter />
      <Workflow />
      <UseCases />
      <Pricing />
      <Faq />
      <Cta />
    </main>
  );
}
