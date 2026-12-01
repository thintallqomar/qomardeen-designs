import { createClient } from "https://esm.sh/@supabase/supabase-js@2.58.0";
import { rateLimit, clientIp, sha256, mfaSatisfied } from "../_shared/admin-guard.ts";
import { BASE_SYSTEM_PROMPT, ADMIN_BLOG_PROMPT, VISITOR_RESTRICTION, buildContext } from "./prompt.ts";
import { answer, type Msg } from "./models.ts";

/**
 * Atlas, the site's AI guide. One request = one reply, streamed back as server-sent events.
 * Steps: rate limit -> check the messages -> work out (server-side) whether the caller is the admin ->
 * build the instructions and facts -> ask the model chain in models.ts -> stream the answer.
 */

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const service = () => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

/** Admin powers come from the caller's own sign-in token, checked here; the browser's word is never trusted. */
async function isAdminCaller(req: Request): Promise<boolean> {
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token || token.startsWith("sb_publishable_")) return false;
  try {
    const admin = service();
    const { data } = await admin.auth.getUser(token);
    const userId = data?.user?.id;
    // Admin powers need the authenticator code too when two-step sign-in is on.
    if (!userId || !(await mfaSatisfied(admin as never, token, userId))) return false;
    const { data: roles } = await admin.from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").limit(1);
    return !!roles && roles.length > 0;
  } catch (e) {
    console.error("atlas: admin check failed:", e instanceof Error ? e.message : String(e));
    return false;
  }
}

export async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json(405, { error: "Method not allowed" });

  try {
    // Abuse protection: a visitor can chat freely, but not hammer the paid AI model.
    const limit = await rateLimit(`ai-chat:${await sha256(clientIp(req))}`, 40, 600);
    if (!limit.allowed) return json(429, { error: "You're sending messages too quickly. Please wait a few minutes and try again." });

    const { messages: rawMessages, memory: rawMemory } = await req.json().catch(() => ({}));
    // Only plain user/assistant text is accepted from the browser. A visitor-supplied "system"
    // message could otherwise override Atlas's instructions (prompt injection).
    const messages: Msg[] = Array.isArray(rawMessages)
      ? rawMessages
          .filter((m: any) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
          .slice(-20)
          .map((m: any) => ({ role: m.role, content: m.content.slice(0, 2000) }))
      : [];
    if (!messages.length || !messages.some((m) => m.role === "user")) return json(400, { error: "Invalid request" });

    const isAdmin = await isAdminCaller(req);
    const rules = isAdmin ? BASE_SYSTEM_PROMPT + ADMIN_BLOG_PROMPT : BASE_SYSTEM_PROMPT + VISITOR_RESTRICTION;
    const system = rules + await buildContext(service() as never, rawMemory);
    // Smaller version (6,000 characters of live content instead of 40,000) for Groq's free per-minute limit.
    const compact = async () => rules + await buildContext(service() as never, rawMemory, 6000);

    const { stream, attempts, configured } = await answer(system, compact, messages);
    if (stream) return new Response(stream, { headers: { ...corsHeaders, "Content-Type": "text/event-stream", "Cache-Control": "no-cache" } });

    if (!configured) {
      console.error("atlas: no AI key set. Add GEMINI_API_KEY (and GROQ_API_KEY as backup) in Supabase Edge Function secrets.");
      return json(503, { error: "Atlas isn't set up yet. Please use the contact form on the Hire page." });
    }
    console.error("atlas: every provider failed:", JSON.stringify(attempts.map(({ provider, model, status }) => ({ provider, model, status }))));
    return json(503, { error: "Atlas is very busy right now. Please try again in a minute, or use the contact form on the Hire page." });
  } catch (e) {
    console.error("atlas: chat error:", e instanceof Error ? e.message : String(e));
    return json(500, { error: "Unable to process request" });
  }
}
