import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { mfaSatisfied } from "../_shared/admin-guard.ts";
import { parseAuditEvent } from "../_shared/audit-log-input.ts";

async function hash(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, "Content-Type": "application/json" },
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const authorization = req.headers.get("Authorization") ?? "";
    if (!authorization.startsWith("Bearer ")) return json({ error: "Authentication required" }, 401);

    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
    const { data: userData, error: authError } = await admin.auth.getUser(authorization.slice(7));
    const user = userData.user;
    if (authError || !user) return json({ error: "Authentication required" }, 401);
    if (!(await mfaSatisfied(admin as never, authorization.slice(7), user.id))) return json({ error: "Enter your authenticator code first" }, 401);

    const { data: roles, error: roleError } = await admin
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .in("role", ["admin", "editor", "contributor"])
      .limit(1);
    if (roleError || !roles?.length) return json({ error: "Staff access required" }, 403);

    const parsed = parseAuditEvent(await req.json().catch(() => null));
    if (!parsed) return json({ error: "Invalid audit event" }, 400);

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    const { error } = await admin.from("audit_log").insert({
      ...parsed,
      actor_id: user.id,
      actor_email: user.email ?? null,
      ip_hash: await hash(ip),
      user_agent: (req.headers.get("user-agent") ?? "").slice(0, 300),
    });
    if (error) throw error;
    return json({ ok: true });
  } catch (error) {
    console.error("audit-log failed", error instanceof Error ? error.message : "unknown");
    return json({ error: "Unable to record audit event" }, 500);
  }
});