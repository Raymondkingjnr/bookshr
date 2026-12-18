import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { buildNotificationEmail, parseNotificationEmailPayload } from "@/lib/email/notification-email";

const DEFAULT_FROM = "Bookshr <notifications@contact.bookshr.site>";
const DEFAULT_SITE_URL = "https://bookshr.site";

// Constant-time compare so the secret can't be guessed from response timing.
function hasValidSecret(header: string | null, secret: string) {
  const expected = Buffer.from(`Bearer ${secret}`);
  const given = Buffer.from(header ?? "");
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/**
 * Sends a notification email with Resend. Called only by the notifications email trigger in Supabase (via pg_net),
 * which authenticates with NOTIFICATION_EMAIL_SECRET and sends the recipient's address and the email details.
 */
export async function POST(request: Request) {
  const { RESEND_API_KEY: apiKey, NOTIFICATION_EMAIL_SECRET: secret } = process.env;
  if (!apiKey || !secret) {
    return NextResponse.json({ error: "Notification emails aren't configured yet." }, { status: 500 });
  }

  if (!hasValidSecret(request.headers.get("authorization"), secret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body: unknown = await request.json().catch(() => null);
  const payload = parseNotificationEmailPayload(body);
  if (!payload) return NextResponse.json({ error: "Invalid notification payload." }, { status: 400 });

  const email = buildNotificationEmail(payload, process.env.SITE_URL || DEFAULT_SITE_URL);
  const { data, error } = await new Resend(apiKey).emails.send(
    { from: process.env.EMAIL_FROM || DEFAULT_FROM, to: payload.to, ...email },
    // A retried webhook for the same notification won't send a second email.
    { idempotencyKey: `notification-${payload.notificationId}` },
  );
  // pg_net keeps the response in net._http_response, so the reason is visible there when debugging.
  if (error) return NextResponse.json({ error: error.message }, { status: 502 });

  return NextResponse.json({ id: data.id });
}
