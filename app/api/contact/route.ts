import { NextResponse } from "next/server";
import { normalise, validate } from "@/lib/contact";

/**
 * Contact form endpoint. Sends mail through Resend (https://resend.com).
 *
 * Required environment variables (server-only, never NEXT_PUBLIC_):
 *   RESEND_API_KEY      Resend API key
 *   CONTACT_TO_EMAIL    Inbox that receives messages (kept private; never sent to the browser)
 *   CONTACT_FROM_EMAIL  Sender on a domain verified in Resend, e.g. "Portfolio <hello@your-domain.com>"
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Best-effort, per-instance rate limit: 5 messages per IP per 10 minutes.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return false;
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const json = (status: number, body: Record<string, unknown>) => NextResponse.json(body, { status });

export async function POST(req: Request) {
  if (!req.headers.get("content-type")?.includes("application/json")) {
    return json(415, { ok: false, code: "bad_request", message: "Unsupported request." });
  }

  let raw: Record<string, unknown>;
  try {
    raw = await req.json();
  } catch {
    return json(400, { ok: false, code: "bad_request", message: "The request could not be read." });
  }

  // Honeypot: real visitors never fill this hidden field. Pretend success so bots learn nothing,
  // but send nothing.
  if (typeof raw.website === "string" && raw.website.trim() !== "") {
    return json(200, { ok: true });
  }

  const input = normalise(raw);
  const errors = validate(input);
  if (Object.keys(errors).length) {
    return json(422, { ok: false, code: "invalid", message: "Please check the highlighted fields.", errors });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
  if (rateLimited(ip)) {
    return json(429, { ok: false, code: "rate_limited", message: "Too many messages in a short time. Please try again in a few minutes." });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !to || !from) {
    console.error("[contact] Not configured: set RESEND_API_KEY, CONTACT_TO_EMAIL and CONTACT_FROM_EMAIL.");
    return json(503, {
      ok: false,
      code: "not_configured",
      message: "The contact form isn't connected yet, so your message was not sent. Please reach out on LinkedIn instead.",
    });
  }

  const text = `New message from your portfolio\n\nName: ${input.name}\nEmail: ${input.email}\nSubject: ${input.subject}\n\n${input.message}\n`;
  const html = `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.6;color:#151412">
<p style="margin:0 0 16px;color:#6b665d">New message from your portfolio</p>
<p style="margin:0"><strong>Name:</strong> ${escapeHtml(input.name)}</p>
<p style="margin:0"><strong>Email:</strong> ${escapeHtml(input.email)}</p>
<p style="margin:0 0 16px"><strong>Subject:</strong> ${escapeHtml(input.subject)}</p>
<div style="white-space:pre-wrap;border-top:1px solid #e4ded1;padding-top:16px">${escapeHtml(input.message)}</div>
</div>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: input.email,
        subject: `Portfolio: ${input.subject}`,
        text,
        html,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error("[contact] Resend error", res.status, await res.text().catch(() => ""));
      return json(502, { ok: false, code: "send_failed", message: "Your message couldn't be sent right now. Please try again, or reach out on LinkedIn." });
    }
  } catch (err) {
    console.error("[contact] Network error", err);
    return json(502, { ok: false, code: "send_failed", message: "Your message couldn't be sent right now. Please try again, or reach out on LinkedIn." });
  }

  return json(200, { ok: true });
}
