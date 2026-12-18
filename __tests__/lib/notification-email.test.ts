import { describe, expect, it } from "vitest";
import {
  buildNotificationEmail,
  parseNotificationEmailPayload,
  type NotificationEmailPayload,
} from "@/lib/email/notification-email";

const base: NotificationEmailPayload = {
  notificationId: "11111111-1111-4111-8111-111111111111",
  type: "exchange_requested",
  to: "ada@example.com",
  recipientName: "Ada",
  actorName: "Tunde",
  bookId: "22222222-2222-4222-8222-222222222222",
  bookTitle: "Things Fall Apart",
  offeredBookTitle: "Half of a Yellow Sun",
};

describe("parseNotificationEmailPayload", () => {
  it("accepts a valid payload", () => {
    expect(parseNotificationEmailPayload(base)).toEqual(base);
  });

  it("turns missing or blank optional fields into null", () => {
    const parsed = parseNotificationEmailPayload({
      ...base,
      recipientName: "  ",
      actorName: undefined,
      offeredBookTitle: "",
    });
    expect(parsed).toMatchObject({ recipientName: null, actorName: null, offeredBookTitle: null });
  });

  it.each([
    ["a non-object body", null],
    ["a type that doesn't send email", { ...base, type: "bid_placed" }],
    ["an invalid email", { ...base, to: "not-an-email" }],
    ["a non-uuid book id", { ...base, bookId: "abc" }],
    ["a missing book title", { ...base, bookTitle: "" }],
  ])("rejects %s", (_, body) => {
    expect(parseNotificationEmailPayload(body)).toBeNull();
  });
});

describe("buildNotificationEmail", () => {
  it("tells the owner about a new swap request and links to the book", () => {
    const email = buildNotificationEmail(base, "https://bookshr.site/");
    expect(email.subject).toBe("New swap request for “Things Fall Apart”");
    expect(email.text).toContain("Tunde wants to swap “Half of a Yellow Sun” for your book “Things Fall Apart”.");
    expect(email.html).toContain(`href="https://bookshr.site/books/${base.bookId}"`);
  });

  it("tells the requester their request was accepted", () => {
    const email = buildNotificationEmail({ ...base, type: "exchange_accepted" }, "https://bookshr.site");
    expect(email.subject).toBe("Your swap request for “Things Fall Apart” was accepted");
    expect(email.text).toContain("Tunde accepted your request");
  });

  it("points a declined requester to browse other books", () => {
    const email = buildNotificationEmail({ ...base, type: "exchange_declined" }, "https://bookshr.site");
    expect(email.subject).toBe("Your swap request for “Things Fall Apart” was declined");
    expect(email.html).toContain('href="https://bookshr.site/books"');
  });

  it("congratulates the auction winner", () => {
    const email = buildNotificationEmail(
      { ...base, type: "auction_won", offeredBookTitle: null },
      "https://bookshr.site",
    );
    expect(email.subject).toBe("You won the auction for “Things Fall Apart”");
    expect(email.text).toContain("contact Tunde on WhatsApp");
  });

  it("falls back when names are missing", () => {
    const email = buildNotificationEmail({ ...base, recipientName: null, actorName: null }, "https://bookshr.site");
    expect(email.text).toContain("Hi there,");
    expect(email.text).toContain("A reader wants to swap");
  });

  it("escapes user-written names and titles in the HTML", () => {
    const email = buildNotificationEmail(
      { ...base, actorName: "<script>x</script>", bookTitle: 'A "bold" <b>title</b>' },
      "https://bookshr.site",
    );
    expect(email.html).not.toContain("<script>");
    expect(email.html).not.toContain("<b>title</b>");
    expect(email.html).toContain("&lt;script&gt;");
  });

  it("keeps the subject on one line", () => {
    const email = buildNotificationEmail({ ...base, bookTitle: "Line one\nLine two" }, "https://bookshr.site");
    expect(email.subject).not.toContain("\n");
  });
});
