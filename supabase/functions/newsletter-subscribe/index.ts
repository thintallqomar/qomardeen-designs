import { serviceClient, rateLimit, clientIp, sha256 } from "../_shared/admin-guard.ts";
import { sendEmail, esc, OWNER_EMAIL, usingTestSender } from "../_shared/email.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

/**
 * Footer newsletter sign-up.
 * Saves the address (duplicates are fine), emails you a short "new subscriber" note, and, once a sending
 * domain is verified in Resend (RESEND_FROM set), sends the subscriber a welcome email too.
 * With Resend's test sender a welcome email cannot reach other people's inboxes, so it is skipped.
 */
const emailRe = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  try {
    const limit = await rateLimit(`newsletter:${await sha256(clientIp(req))}`, 6, 3600);
    if (!limit.allowed) return json({ error: "Too many sign-ups from here. Please try again later." }, 429);

    const body = await req.json().catch(() => ({}));
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!email || email.length > 255 || !emailRe.test(email)) return json({ error: "Please enter a valid email." }, 400);

    const admin = serviceClient();
    const { error } = await admin.from("newsletter_subscribers").insert({ email });
    if (error && error.code === "23505") return json({ success: true, already: true });
    if (error) {
      console.error("newsletter insert failed:", error.message);
      return json({ error: "Could not save your subscription." }, 500);
    }

    const note = await sendEmail({
      to: OWNER_EMAIL,
      replyTo: email,
      subject: `New newsletter subscriber: ${email}`,
      html: `<div style="font-family:Arial,sans-serif;padding:20px"><p><strong>${esc(email)}</strong> subscribed to your newsletter from the site footer.</p></div>`,
    });

    let welcomed = false;
    if (!usingTestSender()) {
      const welcome = await sendEmail({
        to: email,
        replyTo: OWNER_EMAIL,
        subject: "Thanks for subscribing",
        html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:20px;color:#111">
          <p>Hi,</p>
          <p>Thanks for subscribing. You'll get my new case studies and design notes when they're published, nothing else.</p>
          <p>Qomardeen</p>
        </div>`,
      });
      welcomed = welcome.ok;
    }

    return json({ success: true, notified: note.ok, welcomed });
  } catch (e) {
    console.error("newsletter error:", e);
    return json({ error: "Could not save your subscription." }, 500);
  }
});
