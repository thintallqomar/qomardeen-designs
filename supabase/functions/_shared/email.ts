/**
 * One place that sends email (through Resend), used by the enquiry form, the newsletter and the admin test.
 *
 * Settings (Lovable Cloud secrets):
 *  - RESEND_API_KEY  required. Without it nothing is emailed (form entries are still saved).
 *  - RESEND_FROM     optional sender, e.g. "Qomardeen Tijani <hello@yourdomain.com>". Needs a domain verified in Resend.
 *                    Until then Resend's test sender is used, and Resend only delivers it to the email address
 *                    that owns the Resend account.
 *  - NOTIFY_EMAIL    optional: where your own notifications go (default qomardeentijani@gmail.com).
 *
 * Returns Resend's own error text, so failures can be shown in the admin instead of disappearing.
 */
export const OWNER_EMAIL = Deno.env.get("NOTIFY_EMAIL") || "qomardeentijani@gmail.com";
const FROM = Deno.env.get("RESEND_FROM") || "Portfolio <onboarding@resend.dev>";

export const usingTestSender = () => !Deno.env.get("RESEND_FROM");

export const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");

export interface SendResult { ok: boolean; status?: number; error?: string; id?: string }

export async function sendEmail(msg: { to: string; subject: string; html: string; replyTo?: string | null }): Promise<SendResult> {
  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) return { ok: false, error: "RESEND_API_KEY is not set in Lovable Cloud secrets." };
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: FROM,
        to: msg.to,
        subject: msg.subject,
        html: msg.html,
        ...(msg.replyTo ? { reply_to: msg.replyTo } : {}),
      }),
    });
    const text = await res.text();
    if (!res.ok) {
      let error = text;
      try { error = (JSON.parse(text) as { message?: string }).message ?? text; } catch { /* plain text */ }
      console.error("resend error:", res.status, error);
      return { ok: false, status: res.status, error };
    }
    let id: string | undefined;
    try { id = (JSON.parse(text) as { id?: string }).id; } catch { /* */ }
    return { ok: true, status: res.status, id };
  } catch (e) {
    const error = e instanceof Error ? e.message : String(e);
    console.error("resend request failed:", error);
    return { ok: false, error };
  }
}
