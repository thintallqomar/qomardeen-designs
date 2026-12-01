import { pickGeminiModel } from "../_shared/gemini-model.ts";

/**
 * Atlas's model chain. Each provider is tried in turn until one starts answering:
 *   1. Google Gemini   (GEMINI_API_KEY; model GEMINI_MODEL, default gemini-3.8-flash)
 *      busy (429/500/503): one retry, then another flash model the key can use; retired (404): that model straight away
 *   2. Anthropic Claude (ANTHROPIC_API_KEY; model ANTHROPIC_MODEL, default claude-haiku-5-5)
 *   3. Lovable AI gateway (LOVABLE_API_KEY), only if that key is set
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
  const call = (model: string) => post(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`,
    { "x-goog-api-key": key },
    {
      systemInstruction: { parts: [{ text: system }] },
      contents: messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
    },
  );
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

/** Returns a stream from the first provider that answers, or null (with every attempt logged) if none did. */
export async function answer(system: string, raw: Msg[]): Promise<{ stream: ReadableStream<Uint8Array> | null; attempts: Attempt[]; configured: boolean }> {
  const messages = tidy(raw);
  const attempts: Attempt[] = [];
  const configured = ["GEMINI_API_KEY", "ANTHROPIC_API_KEY", "LOVABLE_API_KEY"].some((k) => !!Deno.env.get(k));
  for (const provider of [gemini, claude, lovable]) {
    const stream = await provider(system, messages, attempts);
    if (stream) return { stream, attempts, configured };
  }
  return { stream: null, attempts, configured };
}
