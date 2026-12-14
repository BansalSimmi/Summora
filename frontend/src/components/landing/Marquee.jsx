const words = ["Text", "Word", "PDF", "PowerPoint", "YouTube", "Video", "Images", "Audio", "Articles", "Web pages"];

export const Marquee = () => (
  <section className="relative overflow-hidden border-y border-slate-900/10 bg-[#EEF0E8] py-8" data-testid="editorial-marquee">
    <div className="marquee-track flex w-max">
      {[0, 1].map((k) => (
        <div key={k} className="flex shrink-0 items-center" aria-hidden={k === 1}>
          {words.map((w) => (
            <span key={w} className="flex items-center">
              <span className="px-8 font-serif text-4xl italic text-slate-700 sm:text-6xl">{w}</span>
              <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" />
            </span>
          ))}
        </div>
      ))}
    </div>
  </section>
);
