import { pickGeminiModel } from "../_shared/gemini-model.ts";

/**
 * Atlas's model chain. Each provider is tried in turn until one starts answering:
 *   1. Google Gemini   (GEMINI_API_KEY; model GEMINI_MODEL, default gemini-3.8-flash)
 *      busy (429/500/503): one retry, then another flash model the key can use; retired (404): that model straight away
 *   2. Groq (GROQ_API_KEY; model GROQ_MODEL, default llama-3.3-70b-versatile; free tier)
 *      gets the compact prompt (less live content) to stay inside its free per-minute token limit;
 *      an unknown/retired model is swapped for another one the key lists
 *   3. Anthropic Claude (ANTHROPIC_API_KEY; model ANTHROPIC_MODEL, default claude-haiku-5-5), only if set
 *   4. Lovable AI gateway (LOVABLE_API_KEY), only if that key is set
 * Whichever answers, the browser gets the same stream format it always read:
 *   data: {"choices":[{"delta":{"content":"..."}}]}   ...   data: [DONE]
 * A provider is only "chosen" once it returns 200, so a failure never reaches the visitor half-way.
 */

export type Msg = { role: "user" | "assistant"; content: string };
type Attempt = { provider: string; model: string; status: number; detail: string };

const TIMEOUT_MS = 25_000;
const enc = new TextEncoder();
const chunk = (text: string) => enc.encode(`data: ${JSON.stringify({ choices: [{ delta: { content: text } }] })}\n\n`);
const DONE = enc.encode("data: [DONE]\n\n");
const BUSY = [429, 500, 502, 503, 504];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Both APIs want the conversation to start with the visitor and alternate turns; merge or drop anything else. */
export function tidy(messages: Msg[]): Msg[] {
  const out: Msg[] = [];
  for (const m of messages) {
    if (!m.content.trim()) continue;
    if (!out.length && m.role !== "user") continue;
    const last = out[out.length - 1];
    if (last && last.role === m.role) last.content += "\n\n" + m.content;
    else out.push({ ...m });
  }
  return out;
}

/** Reads an SSE body line by line and re-emits only the text, in the site's format. */
function reshape(body: ReadableStream<Uint8Array>, textOf: (event: any) => string): ReadableStream<Uint8Array> {
  const dec = new TextDecoder();
  let buffer = "";
  const handle = (line: string, out: TransformStreamDefaultController<Uint8Array>) => {
    if (!line.startsWith("data:")) return;
    const raw = line.slice(5).trim();
    if (!raw || raw === "[DONE]") return;
    try {
      const text = textOf(JSON.parse(raw));
      if (text) out.enqueue(chunk(text));
    } catch { /* keep-alive or partial line */ }
  };
  return body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
    transform(part, out) {
      buffer += dec.decode(part, { stream: true });
      let i: number;
      while ((i = buffer.indexOf("\n")) !== -1) {
        handle(buffer.slice(0, i).replace(/\r$/, ""), out);
        buffer = buffer.slice(i + 1);
      }
    },
    flush(out) {
      if (buffer.trim()) handle(buffer.trim(), out);
      out.enqueue(DONE);
    },
  }));
}

async function post(url: string, headers: Record<string, string>, body: unknown): Promise<Response> {
  try {
    return await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body), signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch (e) {
    // network error or timeout: treat like a busy provider
    return new Response(e instanceof Error ? e.message : String(e), { status: 504 });
  }
}

async function note(attempts: Attempt[], provider: string, model: string, res: Response) {
  const detail = (await res.clone().text().catch(() => "")).slice(0, 400);
  attempts.push({ provider, model, status: res.status, detail });
  console.error(`atlas: ${provider} ${model} -> ${res.status} ${detail}`);
}

async function gemini(system: string, messages: Msg[], attempts: Attempt[]): Promise<ReadableStream<Uint8Array> | null> {
  const key = Deno.env.get("GEMINI_API_KEY");
  if (!key) return null;
  // Atlas answers from the facts it is given, so it skips the model's long "thinking" step and starts
  // writing straight away. A model that doesn't take that setting (400) is asked again without it.
  const send = (model: string, quick: boolean) => post(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`,
    { "x-goog-api-key": key },
    {
      systemInstruction: { parts: [{ text: system }] },
      contents: messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
      ...(quick ? { generationConfig: { thinkingConfig: { thinkingLevel: "minimal" } } } : {}),
    },
  );
  const call = async (model: string) => {
    const res = await send(model, true);
    if (res.status !== 400) return res;
    await note(attempts, "gemini", `${model} (quick)`, res);
    return send(model, false);
  };
  const textOf = (e: any) => (e?.candidates?.[0]?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? "").join("");
  let model = Deno.env.get("GEMINI_MODEL") || "gemini-3.8-flash";
  let res = await call(model);
  if (BUSY.includes(res.status)) {
    await note(attempts, "gemini", model, res);
    await wait(700);
    res = await call(model);
  }
  if (res.status === 404 || BUSY.includes(res.status)) {
    await note(attempts, "gemini", model, res);
    const other = await pickGeminiModel(key, "streamGenerateContent", model);
    if (other) { model = other; res = await call(model); }
  }
  if (res.ok && res.body) { console.log(`atlas: answered by gemini ${model}`); return reshape(res.body, textOf); }
  await note(attempts, "gemini", model, res);
  return null;
}

/** Groq models to try, best first, when GROQ_MODEL is unset or no longer offered. */
const GROQ_PREFERRED = ["llama-3.3-70b-versatile", "openai/gpt-oss-120b", "meta-llama/llama-4-maverick-17b-128e-instruct", "openai/gpt-oss-20b", "llama-3.1-8b-instant"];
let groqPick: string | null = null;

async function groqModels(key: string): Promise<string[]> {
  try {
    const res = await fetch("https://api.groq.com/openai/v1/models", { headers: { Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) return [];
    const data = await res.json() as { data?: { id: string; active?: boolean }[] };
    const ids = (data.data ?? []).filter((m) => m.active !== false).map((m) => m.id);
    console.log("Groq models this key can use:", ids.join(", "));
    return ids;
  } catch { return []; }
}

async function groq(compact: string, messages: Msg[], attempts: Attempt[]): Promise<ReadableStream<Uint8Array> | null> {
  const key = Deno.env.get("GROQ_API_KEY");
  if (!key) return null;
  const call = (model: string) => post("https://api.groq.com/openai/v1/chat/completions", { Authorization: `Bearer ${key}` },
    { model, messages: [{ role: "system", content: compact }, ...messages], stream: true, max_tokens: 1200, temperature: 0.6 });
  const textOf = (e: any) => e?.choices?.[0]?.delta?.content ?? "";
  let model = Deno.env.get("GROQ_MODEL") || groqPick || GROQ_PREFERRED[0];
  let res = await call(model);
  if (BUSY.includes(res.status)) {
    await note(attempts, "groq", model, res);
    await wait(700);
    res = await call(model);
  }
  // Model retired or unknown (Groq answers 404, or 400 "model_decommissioned"/"model_not_found"): pick another.
  if (res.status === 404 || (res.status === 400 && /model/i.test(await res.clone().text().catch(() => "")))) {
    await note(attempts, "groq", model, res);
    const available = await groqModels(key);
    const next = GROQ_PREFERRED.find((m) => m !== model && available.includes(m));
    if (next) { groqPick = next; model = next; res = await call(model); }
  }
  if (res.ok && res.body) { console.log(`atlas: answered by groq ${model}`); return reshape(res.body, textOf); }
  await note(attempts, "groq", model, res);
  return null;
}

async function claude(system: string, messages: Msg[], attempts: Attempt[]): Promise<ReadableStream<Uint8Array> | null> {
  const key = Deno.env.get("ANTHROPIC_API_KEY");
  if (!key) return null;
  const model = Deno.env.get("ANTHROPIC_MODEL") || "claude-haiku-5-5";
  const call = () => post(
    "https://api.anthropic.com/v1/messages",
    { "x-api-key": key, "anthropic-version": "2023-06-01" },
    { model, system, messages, max_tokens: 1500, stream: true },
  );
  const textOf = (e: any) => (e?.type === "content_block_delta" && e.delta?.type === "text_delta" ? e.delta.text ?? "" : "");
  let res = await call();
  if (BUSY.includes(res.status) || res.status === 529) {
    await note(attempts, "claude", model, res);
    await wait(700);
    res = await call();
  }
  if (res.ok && res.body) { console.log(`atlas: answered by claude ${model}`); return reshape(res.body, textOf); }
  await note(attempts, "claude", model, res);
  return null;
}

async function lovable(system: string, messages: Msg[], attempts: Attempt[]): Promise<ReadableStream<Uint8Array> | null> {
  const key = Deno.env.get("LOVABLE_API_KEY");
  if (!key) return null;
  const model = "google/gemini-3-flash-preview";
  const res = await post("https://ai.gateway.lovable.dev/v1/chat/completions", { Authorization: `Bearer ${key}` },
    { model, messages: [{ role: "system", content: system }, ...messages], stream: true });
  if (res.ok && res.body) { console.log("atlas: answered by lovable gateway"); return reshape(res.body, (e: any) => e?.choices?.[0]?.delta?.content ?? ""); }
  await note(attempts, "lovable", model, res);
  return null;
}

/**
 * Returns a stream from the first provider that answers, or null (with every attempt logged) if none did.
 * `compact` is the same prompt with less live content, for providers with small free limits (Groq);
 * it is only built if needed.
 */
export async function answer(system: string, compact: () => Promise<string>, raw: Msg[]): Promise<{ stream: ReadableStream<Uint8Array> | null; attempts: Attempt[]; configured: boolean }> {
  const messages = tidy(raw);
  const attempts: Attempt[] = [];
  const configured = ["GEMINI_API_KEY", "GROQ_API_KEY", "ANTHROPIC_API_KEY", "LOVABLE_API_KEY"].some((k) => !!Deno.env.get(k));
  const chain: ((m: Msg[], a: Attempt[]) => Promise<ReadableStream<Uint8Array> | null>)[] = [
    (m, a) => gemini(system, m, a),
    async (m, a) => (Deno.env.get("GROQ_API_KEY") ? groq(await compact(), m, a) : null),
    (m, a) => claude(system, m, a),
    (m, a) => lovable(system, m, a),
  ];
  for (const provider of chain) {
    const stream = await provider(messages, attempts);
    if (stream) return { stream, attempts, configured };
  }
  return { stream: null, attempts, configured };
}
