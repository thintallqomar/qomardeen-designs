/**
 * Picks a Gemini model this API key can actually use.
 *
 * Google retires model names (e.g. gemini-2.5-flash now returns 404 "no longer available to new users").
 * When the configured model gives a 404 (or stays busy: 503/429), we ask Google which models the key can call and take the newest
 * stable "flash" model that supports the method we need. The full list is logged, so the Supabase logs
 * show exactly what is available. The answer is cached for the life of the function instance.
 */
let cached: { method: string; model: string } | null = null;

const version = (name: string) => {
  const m = name.match(/gemini-(\d+(?:\.\d+)?)/);
  return m ? parseFloat(m[1]) : 0;
};

export async function pickGeminiModel(key: string, method: "generateContent" | "streamGenerateContent", avoid: string): Promise<string | null> {
  // Cached pick, unless it is the model that just failed.
  if (cached && cached.method === method && cached.model !== avoid) return cached.model;
  try {
    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=200", {
      headers: { "x-goog-api-key": key },
    });
    if (!res.ok) {
      console.error("Gemini model list failed:", res.status, await res.text().catch(() => ""));
      return null;
    }
    const data = await res.json() as { models?: { name: string; supportedGenerationMethods?: string[] }[] };
    const usable = (data.models ?? [])
      .filter(m => (m.supportedGenerationMethods ?? []).includes(method === "streamGenerateContent" ? "generateContent" : method))
      .map(m => m.name.replace(/^models\//, ""));
    console.log("Gemini models this key can use:", usable.join(", "));
    const flash = usable
      .filter(n => n !== avoid && /^gemini-[\d.]+-flash/.test(n) && !/lite|image|tts|audio|live|thinking|exp/.test(n))
      // stable names first (no "-preview-…" or dated suffix), then newest version
      .sort((a, b) => Number(/preview|\d{2}-\d{2}/.test(a)) - Number(/preview|\d{2}-\d{2}/.test(b)) || version(b) - version(a));
    const pick = flash[0] ?? usable.find(n => n !== avoid && n.startsWith("gemini-")) ?? null;
    if (pick) {
      cached = { method, model: pick };
      console.log(`Gemini: "${avoid}" failed, using "${pick}". Set the GEMINI_MODEL secret to "${pick}" to skip this lookup.`);
    }
    return pick;
  } catch (e) {
    console.error("Gemini model list error:", e instanceof Error ? e.message : String(e));
    return null;
  }
}
