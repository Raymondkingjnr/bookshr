import type { Database } from "@/types/database.types";

type NotificationType = Database["public"]["Enums"]["notification_type"];

/** The notification types that also go out by email. The database trigger sends only these. */
export const EMAIL_NOTIFICATION_TYPES = [
  "exchange_requested",
  "exchange_accepted",
  "exchange_declined",
  "auction_won",
] as const satisfies readonly NotificationType[];

export type EmailNotificationType = (typeof EMAIL_NOTIFICATION_TYPES)[number];

/** The JSON body the notifications email trigger posts to /api/emails/notification. */
export type NotificationEmailPayload = {
  notificationId: string;
  type: EmailNotificationType;
  to: string;
  recipientName: string | null;
  actorName: string | null;
  bookId: string;
  bookTitle: string;
  offeredBookTitle: string | null;
};

export type NotificationEmail = { subject: string; html: string; text: string };

const isNonEmpty = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0;
const isEmailType = (value: unknown): value is EmailNotificationType =>
  EMAIL_NOTIFICATION_TYPES.some((type) => type === value);
// Optional text (names, the offered book): missing, null or blank all become null.
const optionalText = (value: unknown) => (isNonEmpty(value) ? value.trim() : null);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Returns the payload when the required fields have the expected shape, otherwise null. */
export function parseNotificationEmailPayload(body: unknown): NotificationEmailPayload | null {
  if (typeof body !== "object" || body === null) return null;
  const b = body as Record<string, unknown>;
  if (
    !isNonEmpty(b.notificationId) ||
    !UUID.test(b.notificationId) ||
    !isEmailType(b.type) ||
    !isNonEmpty(b.to) ||
    !EMAIL.test(b.to.trim()) ||
    !isNonEmpty(b.bookId) ||
    !UUID.test(b.bookId) ||
    !isNonEmpty(b.bookTitle)
  ) {
    return null;
  }
  return {
    notificationId: b.notificationId,
    type: b.type,
    to: b.to.trim(),
    recipientName: optionalText(b.recipientName),
    actorName: optionalText(b.actorName),
    bookId: b.bookId,
    bookTitle: b.bookTitle.trim(),
    offeredBookTitle: optionalText(b.offeredBookTitle),
  };
}

// Names and titles are typed by users, so they're escaped before going into HTML.
const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// Subjects are a single header line.
const oneLine = (value: string) => value.replace(/\s+/g, " ").trim();

type Content = { subject: string; heading: string; lines: string[]; cta: { label: string; path: string } };

function contentFor(p: NotificationEmailPayload): Content {
  const actor = p.actorName ?? "A reader";
  const book = `“${p.bookTitle}”`;
  const offered = p.offeredBookTitle ? `“${p.offeredBookTitle}”` : "one of their books";
  const bookPath = `/books/${p.bookId}`;

  switch (p.type) {
    case "exchange_requested":
      return {
        subject: `New swap request for ${book}`,
        heading: "You have a new swap request",
        lines: [`${actor} wants to swap ${offered} for your book ${book}.`, "Open the book page to accept or decline."],
        cta: { label: "Review request", path: bookPath },
      };
    case "exchange_accepted":
      return {
        subject: `Your swap request for ${book} was accepted`,
        heading: "Your swap request was accepted",
        lines: [
          `${actor} accepted your request to swap ${offered} for ${book}.`,
          "Open the book page to message them on WhatsApp and arrange the exchange.",
        ],
        cta: { label: "View swap", path: bookPath },
      };
    case "exchange_declined":
      return {
        subject: `Your swap request for ${book} was declined`,
        heading: "Your swap request was declined",
        lines: [
          `Your request to swap ${offered} for ${book} wasn't accepted this time.`,
          "There are more books waiting to be swapped on Bookshr.",
        ],
        cta: { label: "Browse books", path: "/books" },
      };
    case "auction_won":
      return {
        subject: `You won the auction for ${book}`,
        heading: "Congratulations, you won the auction",
        lines: [
          `Your bid was the highest for ${book}.`,
          `Open the book page to contact ${p.actorName ?? "the owner"} on WhatsApp and arrange payment and pickup.`,
        ],
        cta: { label: "View book", path: bookPath },
      };
  }
}

// Email clients ignore CSS variables, so the brand colours from app/globals.css are inlined here.
const COLORS = {
  primary: "#2f6b52", // --color-primary-500
  text: "#18181b", // --color-gray-900
  muted: "#71717a", // --color-gray-500
  background: "#faf6f0", // --color-cream-50
  surface: "#ffffff",
};

/** Builds the subject, HTML and plain-text versions of a notification email. */
export function buildNotificationEmail(payload: NotificationEmailPayload, siteUrl: string): NotificationEmail {
  const { subject, heading, lines, cta } = contentFor(payload);
  const base = siteUrl.replace(/\/+$/, "");
  const ctaUrl = `${base}${cta.path}`;
  const greeting = `Hi ${payload.recipientName ?? "there"},`;

  const text = [greeting, "", ...lines, "", `${cta.label}: ${ctaUrl}`, "", "— Bookshr"].join("\n");

  const paragraphs = lines
    .map(
      (line) =>
        `<p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:${COLORS.text};">${escapeHtml(line)}</p>`,
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:0;background:${COLORS.background};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORS.background};padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:${COLORS.surface};border-radius:12px;padding:32px;">
            <tr><td style="font-size:20px;font-weight:700;color:${COLORS.primary};padding-bottom:24px;">Bookshr</td></tr>
            <tr><td style="font-size:20px;font-weight:600;color:${COLORS.text};padding-bottom:16px;">${escapeHtml(heading)}</td></tr>
            <tr><td><p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:${COLORS.text};">${escapeHtml(greeting)}</p>${paragraphs}</td></tr>
            <tr>
              <td style="padding-top:12px;">
                <a href="${escapeHtml(ctaUrl)}" style="display:inline-block;background:${COLORS.primary};color:#ffffff;text-decoration:none;font-size:15px;font-weight:600;padding:12px 20px;border-radius:8px;">${escapeHtml(cta.label)}</a>
              </td>
            </tr>
            <tr><td style="padding-top:32px;font-size:12px;line-height:1.5;color:${COLORS.muted};">You're getting this email because of activity on your Bookshr account.</td></tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject: oneLine(subject), html, text };
}
