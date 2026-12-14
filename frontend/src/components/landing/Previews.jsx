import { Play } from "lucide-react";

const Bar = ({ w, c = "bg-slate-200" }) => <div className={`h-2 rounded-full ${c}`} style={{ width: w }} />;

const TextP = () => (
  <div className="grid grid-cols-2 gap-4">
    <div className="space-y-2 rounded-xl bg-slate-50 p-4">{["100%", "92%", "96%", "70%", "88%", "60%"].map((w, i) => <Bar key={i} w={w} />)}</div>
    <div className="space-y-2.5 rounded-xl border border-indigo-100 bg-indigo-50/60 p-4">
      {["Themes", "Key data", "Takeaways"].map((t) => (
        <div key={t} className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-indigo-600" /><span className="text-xs font-semibold text-indigo-900">{t}</span><div className="h-1.5 flex-1 rounded-full bg-indigo-200" /></div>
      ))}
    </div>
  </div>
);
const YouTubeP = () => (
  <div className="relative grid aspect-video place-items-center rounded-xl bg-ink">
    <span className="grid h-11 w-11 place-items-center rounded-full bg-red-500 transition-transform duration-500 group-hover:scale-110"><Play className="h-4 w-4 fill-white text-white" /></span>
    <div className="absolute inset-x-3 bottom-3 flex gap-1.5">{["Transcript", "Mind map", "FAQ"].map((t) => <span key={t} className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] text-white">{t}</span>)}</div>
  </div>
);
const DocP = () => (
  <div className="space-y-2 rounded-xl bg-slate-50 p-4">
    <Bar w="45%" c="bg-slate-700" />
    <div className="grid grid-cols-3 gap-1 py-1">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-3 rounded-sm bg-sky-200" />)}</div>
    <Bar w="90%" /><Bar w="75%" />
  </div>
);
const PdfP = () => (
  <div className="relative h-24">
    {[0, 1, 2].map((i) => (
      <div key={i} className="absolute top-0 h-24 w-20 rounded-lg border border-slate-200 bg-white p-2 shadow-sm transition-transform duration-500" style={{ left: `${i * 26}%`, transform: `rotate(${(i - 1) * 6}deg)` }}>
        <div className="mb-1.5 h-1.5 w-8 rounded bg-rose-400" /><div className="space-y-1">{[1, 2, 3, 4].map((k) => <div key={k} className="h-1 rounded bg-slate-200" />)}</div>
      </div>
    ))}
  </div>
);
const PptP = () => (
  <div className="flex gap-2">
    {[40, 70, 55].map((h, i) => (
      <div key={i} className="flex h-20 flex-1 items-end gap-1 rounded-lg bg-amber-50 p-2">
        <div className="w-full rounded-sm bg-amber-400" style={{ height: `${h}%` }} /><div className="w-full rounded-sm bg-amber-300" style={{ height: `${h - 20}%` }} />
      </div>
    ))}
  </div>
);
const VideoP = () => (
  <div className="rounded-xl bg-slate-50 p-4">
    <div className="relative h-2 rounded-full bg-slate-200"><div className="absolute inset-y-0 left-0 w-2/3 rounded-full bg-indigo-600" />
      {[15, 40, 62].map((l) => <span key={l} className="absolute -top-1 h-4 w-1 rounded bg-ink" style={{ left: `${l}%` }} />)}</div>
    <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-mono text-slate-600"><span>00:42 Intro</span><span>03:10 Key idea</span><span>EN → ES</span></div>
  </div>
);
const ImageP = () => (
  <div className="relative overflow-hidden rounded-xl bg-slate-100 p-4">
    <div className="space-y-2 opacity-70">{["85%", "95%", "60%", "80%"].map((w, i) => <Bar key={i} w={w} c="bg-slate-300" />)}</div>
    <div className="scan-line absolute inset-x-0 h-8 bg-gradient-to-b from-transparent via-emerald-400/40 to-transparent" />
  </div>
);
const AudioP = () => (
  <div className="flex h-16 items-center gap-[3px]">
    {Array.from({ length: 34 }).map((_, i) => <span key={i} className="wave-bar w-full rounded-full bg-indigo-500" style={{ height: `${20 + ((i * 37) % 70)}%`, animationDelay: `${i * 0.05}s` }} />)}
  </div>
);
const ArticleP = () => (
  <div className="rounded-xl bg-slate-50 p-4">
    <div className="mb-2 flex justify-between text-[11px] font-mono text-slate-600"><span>Short</span><span>Detailed</span></div>
    <div className="relative h-1.5 rounded-full bg-slate-200"><span className="absolute -top-1.5 left-[35%] h-4 w-4 rounded-full border-2 border-white bg-indigo-600 shadow transition-[left] duration-700 group-hover:left-[70%]" /></div>
  </div>
);
const UrlP = () => (
  <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5">
    <span className="h-2 w-2 rounded-full bg-emerald-500" /><span className="truncate font-mono text-xs text-slate-600">https://any-page.com/long-read</span>
  </div>
);

export const previews = { text: TextP, youtube: YouTubeP, doc: DocP, pdf: PdfP, ppt: PptP, video: VideoP, image: ImageP, audio: AudioP, article: ArticleP, url: UrlP };
