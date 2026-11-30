import { requireActor } from "../_shared/admin-guard.ts";
import { sendEmail, OWNER_EMAIL, usingTestSender } from "../_shared/email.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

/**
 * Admin only: sends one test email to your notification address and returns exactly what Resend said,
 * so you can see why emails are not arriving (missing key, wrong account email, unverified domain...).
 */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  const actor = await requireActor(req);
  if (!actor?.isAdmin) return json({ error: "Admins only." }, 403);

  const res = await sendEmail({
    to: OWNER_EMAIL,
    subject: "Test email from your portfolio",
    html: `<div style="font-family:Arial,sans-serif;padding:20px"><p>It works. Enquiries and newsletter sign-ups will be emailed to ${OWNER_EMAIL}.</p></div>`,
  });
  return json({
    ok: res.ok,
    to: OWNER_EMAIL,
    testSender: usingTestSender(),
    hasKey: !!Deno.env.get("RESEND_API_KEY"),
    status: res.status ?? null,
    error: res.error ?? null,
  });
});
