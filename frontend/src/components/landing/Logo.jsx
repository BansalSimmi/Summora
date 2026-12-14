export const LogoMark = ({ className = "h-8 w-8", dark = false }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <rect width="64" height="64" rx="16" fill={dark ? "#FAF9F5" : "#0F172A"} />
    <rect x="14" y="16" width="36" height="5" rx="2.5" fill={dark ? "#0F172A" : "#FAF9F5"} opacity=".45" />
    <rect x="14" y="26" width="26" height="5" rx="2.5" fill={dark ? "#0F172A" : "#FAF9F5"} opacity=".7" />
    <rect x="14" y="36" width="14" height="5" rx="2.5" fill={dark ? "#0F172A" : "#FAF9F5"} />
    <circle cx="44" cy="44" r="7" fill="#4F46E5" />
    <circle cx="44" cy="44" r="2.6" fill="#FAF9F5" />
  </svg>
);

export const Logo = ({ dark = false }) => (
  <span className="flex items-center gap-2.5">
    <LogoMark dark={dark} />
    <span className={`font-display text-xl font-bold tracking-tight ${dark ? "text-[#FAF9F5]" : "text-ink"}`}>
      Summora
    </span>
  </span>
);
