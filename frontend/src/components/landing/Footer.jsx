import { Link } from "react-router-dom";
import { Logo } from "./Logo";
import { tools } from "./tools";

export const Footer = () => (
  <footer className="bg-ink px-5 pb-10 pt-20 text-slate-300 sm:px-8" data-testid="site-footer">
    <div className="mx-auto max-w-7xl">
      <div className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-4">
          <Logo dark />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-slate-400">The calm way to read everything. Ten AI summarizers in one workspace.</p>
        </div>
        <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm md:col-span-8 md:grid-cols-3">
          {tools.map((t) => <Link key={t.id} to={`/tools/${t.slug}`} data-testid={`footer-link-${t.id}`} className="transition-colors hover:text-white">{t.title}</Link>)}
        </div>
      </div>
      <p className="mt-20 select-none font-display text-[22vw] font-extrabold leading-[0.8] tracking-[-0.06em] text-white/[0.06] md:text-[17vw]">Summora</p>
      <div className="mt-8 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
        <span>© 2026 Summora. All rights reserved.</span>
        <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-emerald-400" />All systems summarizing</span>
      </div>
    </div>
  </footer>
);
