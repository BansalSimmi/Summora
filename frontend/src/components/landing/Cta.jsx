import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Link2 } from "lucide-react";
import { Reveal } from "./Reveal";

export const Cta = () => {
  const [val, setVal] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (val.trim()) {
      navigate(`/workspace?q=${encodeURIComponent(val.trim())}`);
    } else {
      navigate("/workspace");
    }
  };

  return (
    <section id="cta" className="px-4 pb-24 sm:px-8" data-testid="cta-section">
      <Reveal>
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[36px] bg-indigo-600 px-6 py-20 text-white sm:px-14 lg:py-28">
          <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-indigo-400/50 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-40 left-1/3 h-96 w-96 rounded-full bg-emerald-400/30 blur-3xl" />
          <div className="relative max-w-3xl">
            <h2 className="font-display text-4xl font-bold leading-[1.02] tracking-[-0.03em] sm:text-5xl lg:text-7xl">Stop skimming. <span className="font-serif font-normal italic">Start knowing.</span></h2>
            <p className="mt-6 max-w-xl text-base text-indigo-100 md:text-lg">Paste a link or drop a file. Your first summary is ready before your coffee is.</p>
            <form onSubmit={handleSubmit} className="mt-10 flex max-w-xl items-center gap-2 rounded-full bg-white p-2 pl-5">
              <Link2 className="h-5 w-5 shrink-0 text-slate-400" />
              <input
                value={val}
                onChange={(e) => setVal(e.target.value)}
                data-testid="cta-url-input"
                placeholder="Paste a URL, YouTube link or text…"
                className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-slate-500"
              />
              <button
                type="submit"
                data-testid="cta-submit-button"
                className="group flex shrink-0 items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-700"
              >
                <span className="hidden sm:inline">Summarize</span><ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </form>
          </div>
        </div>
      </Reveal>
    </section>
  );
};
