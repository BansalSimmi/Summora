const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const FILE_BASED_TOOLS = ["word", "pdf", "ppt", "video", "image", "audio"];
const URL_BASED_TOOLS = ["youtube", "article", "url"];

/**
 * Calls the corresponding FastAPI tool endpoint (`POST /api/tools/{toolId}`)
 * and returns the validated Pydantic `StudioResponse` JSON.
 */
export async function callFastApiTool({
  toolId = "text",
  inputText = "",
  rawFile = null,
  attachedFile = null,
  summaryLength = "short",
  translateEnabled = false,
  targetLanguage = "en",
  transcriptLanguage = "default",
}) {
  const endpoint = `${API_BASE_URL}/api/tools/${toolId}`;

  // 1. File-based tools: POST multipart/form-data
  if (FILE_BASED_TOOLS.includes(toolId)) {
    const formData = new FormData();
    if (rawFile instanceof File) {
      formData.append("file", rawFile);
    }
    formData.append("raw_text", inputText || "");
    formData.append("filename", attachedFile?.name || rawFile?.name || `sample.${toolId}`);
    formData.append("summary_style", summaryLength);
    formData.append("translate_enabled", String(Boolean(translateEnabled)));
    formData.append("target_language", targetLanguage);

    const res = await fetch(endpoint, {
      method: "POST",
      body: formData,
    });
    if (!res.ok) {
      throw new Error(`FastAPI /api/tools/${toolId} error: ${res.status}`);
    }
    return await res.json();
  }

  // 2. URL-based tools (youtube, article, url): POST JSON `UrlSummarizeRequest`
  if (URL_BASED_TOOLS.includes(toolId)) {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        url: inputText || "https://example.com",
        raw_text: inputText || null,
        summary_style: summaryLength,
        translate_enabled: Boolean(translateEnabled),
        target_language: targetLanguage,
        transcript_language: transcriptLanguage,
      }),
    });
    if (!res.ok) {
      throw new Error(`FastAPI /api/tools/${toolId} error: ${res.status}`);
    }
    return await res.json();
  }

  // 3. Default Text Summarizer (`text`): POST JSON `TextSummarizeRequest`
  const res = await fetch(`${API_BASE_URL}/api/tools/text`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text: inputText || "Human intelligence is a multidimensional phenomenon.",
      summary_style: summaryLength,
      translate_enabled: Boolean(translateEnabled),
      target_language: targetLanguage,
    }),
  });
  if (!res.ok) {
    throw new Error(`FastAPI /api/tools/text error: ${res.status}`);
  }
  return await res.json();
}

/**
 * Calls `POST /api/tools/chat` (`backend/chains/chat_chain.py`)
 * for the AI Chat tab inside the Split-Screen Studio.
 */
export async function callFastApiChat({
  toolId = "text",
  docTitle = "Document",
  sourceText = "",
  question = "",
  history = [],
}) {
  const res = await fetch(`${API_BASE_URL}/api/tools/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      tool_id: toolId,
      doc_title: docTitle,
      source_text: sourceText,
      question,
      history,
    }),
  });
  if (!res.ok) {
    throw new Error(`FastAPI /api/tools/chat error: ${res.status}`);
  }
  return await res.json();
}
