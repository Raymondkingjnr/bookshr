// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/emails/notification/route";

const send = vi.fn();
vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));

const payload = {
  notificationId: "11111111-1111-4111-8111-111111111111",
  type: "exchange_requested",
  to: "ada@example.com",
  recipientName: "Ada",
  actorName: "Tunde",
  bookId: "22222222-2222-4222-8222-222222222222",
  bookTitle: "Things Fall Apart",
  offeredBookTitle: "Half of a Yellow Sun",
};

const post = (body: unknown, authorization = "Bearer hook-secret") =>
  POST(
    new Request("http://localhost/api/emails/notification", {
      method: "POST",
      headers: { "content-type": "application/json", authorization },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );

beforeEach(() => {
  send.mockReset();
  vi.stubEnv("RESEND_API_KEY", "re_test");
  vi.stubEnv("NOTIFICATION_EMAIL_SECRET", "hook-secret");
  vi.stubEnv("EMAIL_FROM", "Bookshr <notifications@bookshr.site>");
  vi.stubEnv("SITE_URL", "https://bookshr.site");
});

describe("POST /api/emails/notification", () => {
  it("refuses requests without the shared secret", async () => {
    expect((await post(payload, "Bearer wrong")).status).toBe(401);
    expect((await post(payload, "")).status).toBe(401);
    expect(send).not.toHaveBeenCalled();
  });

  it("rejects an invalid payload", async () => {
    expect((await post({ ...payload, to: "nope" })).status).toBe(400);
    expect((await post("not json")).status).toBe(400);
    expect(send).not.toHaveBeenCalled();
  });

  it("sends the email once per notification", async () => {
    send.mockResolvedValue({ data: { id: "email_1" }, error: null });
    const res = await post(payload);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ id: "email_1" });
    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({
        from: "Bookshr <notifications@bookshr.site>",
        to: "ada@example.com",
        subject: "New swap request for “Things Fall Apart”",
      }),
      { idempotencyKey: `notification-${payload.notificationId}` },
    );
  });

  it("reports a Resend failure", async () => {
    send.mockResolvedValue({ data: null, error: { message: "Domain not verified", name: "validation_error" } });
    const res = await post(payload);
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ error: "Domain not verified" });
  });

  it("reports missing configuration", async () => {
    vi.stubEnv("NOTIFICATION_EMAIL_SECRET", "");
    expect((await post(payload)).status).toBe(500);
    expect(send).not.toHaveBeenCalled();
  });
});
