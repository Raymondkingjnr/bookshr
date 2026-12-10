import { createHash } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/cloudinary/sign/route";

const getClaims = vi.fn();
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ auth: { getClaims } }) }));

beforeEach(() => {
  vi.stubEnv("CLOUDINARY_CLOUD_NAME", "demo");
  vi.stubEnv("CLOUDINARY_API_KEY", "key123");
  vi.stubEnv("CLOUDINARY_API_SECRET", "s3cret");
});

describe("POST /api/cloudinary/sign", () => {
  it("refuses signed-out visitors", async () => {
    getClaims.mockResolvedValue({ data: null });
    const res = await POST();
    expect(res.status).toBe(401);
  });

  it("signs the cover upload params for a signed-in user without exposing the secret", async () => {
    getClaims.mockResolvedValue({ data: { claims: { sub: "u1" } } });
    const body = await (await POST()).json();
    const expected = createHash("sha1")
      .update(`allowed_formats=jpg,png,webp&folder=bookshr/covers&timestamp=${body.timestamp}s3cret`)
      .digest("hex");
    expect(body).toMatchObject({ cloudName: "demo", apiKey: "key123", folder: "bookshr/covers", signature: expected });
    expect(JSON.stringify(body)).not.toContain("s3cret");
  });

  it("reports missing configuration", async () => {
    getClaims.mockResolvedValue({ data: { claims: { sub: "u1" } } });
    vi.stubEnv("CLOUDINARY_API_SECRET", "");
    expect((await POST()).status).toBe(500);
  });
});
