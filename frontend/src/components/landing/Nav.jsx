import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { Logo } from "./Logo";

const links = [
  { label: "Workspace", to: "/workspace" },
  { label: "Tools", to: "/#tools" },
  { label: "How it works", to: "/#how" },
  { label: "Use cases", to: "/#use-cases" },
  { label: "Pricing", to: "/#pricing" },
  { label: "FAQ", to: "/#faq" },
];

export const Nav = () => {
  const [open, setOpen] = useState(false);
  return (
    <motion.header
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-4 z-50 px-4"
      data-testid="site-nav"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between rounded-full border border-slate-900/10 bg-white/75 py-2 pl-5 pr-2 shadow-[0_8px_30px_-12px_rgba(15,23,42,0.18)] backdrop-blur-xl">
        <Link to="/" data-testid="nav-logo-link"><Logo /></Link>
        <nav className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              data-testid={`nav-link-${l.label.toLowerCase().replace(/\s+/g, "-")}`}
              className="link-underline text-sm font-medium text-slate-600 transition-colors hover:text-ink"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            to="/workspace"
            data-testid="nav-cta-button"
            className="group hidden items-center gap-1.5 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-600 sm:flex"
          >
            Start summarizing
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
          <button onClick={() => setOpen(!open)} data-testid="nav-mobile-toggle" aria-label="Menu" className="grid h-10 w-10 place-items-center rounded-full bg-slate-100 md:hidden">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="mx-auto mt-2 max-w-6xl rounded-3xl border border-slate-900/10 bg-white/95 p-6 backdrop-blur-xl md:hidden" data-testid="nav-mobile-menu">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className="block py-3 font-display text-2xl font-semibold text-ink"
            >
              {l.label}
            </Link>
          ))}
          <Link
            to="/workspace"
            onClick={() => setOpen(false)}
            className="mt-4 block rounded-full bg-ink py-3 text-center font-semibold text-white"
          >
            Start summarizing
          </Link>
        </div>
      )}
    </motion.header>
  );
};
