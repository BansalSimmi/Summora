import { useSearchParams, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Seo } from "../components/Seo";
import { CalmWorkspace } from "../components/workspace/CalmWorkspace";

export default function WorkspacePage() {
  const [searchParams] = useSearchParams();
  const toolParam = searchParams.get("tool") || "text";
  const initialQuery = searchParams.get("q") || "";

  return (
    <main className="relative min-h-screen bg-paper pb-28 pt-28 sm:pt-36">
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-70" />
      <Seo
        title="Summora — The Calm Workspace"
        description="Summarize text, Word docs, PDFs, PPT, YouTube videos, and web pages in one calm workspace."
      />

      <div className="relative mx-auto max-w-4xl px-4 sm:px-6 mb-6">
        <Link
          to="/"
          data-testid="workspace-back-home"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Overview
        </Link>
      </div>

      <div className="relative">
        <CalmWorkspace initialFormat={toolParam} initialText={initialQuery} />
      </div>
    </main>
  );
}
