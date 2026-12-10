import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Signed params Cloudinary enforces server-side, so a client can't change folder or formats.
const COVER_UPLOAD_PARAMS = { allowed_formats: "jpg,png,webp", folder: "bookshr/covers" };

/** Signs a cover upload so the browser can send the file straight to Cloudinary without the API secret. */
export async function POST() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) return NextResponse.json({ error: "Please sign in to upload a cover." }, { status: 401 });

  const { CLOUDINARY_CLOUD_NAME: cloudName, CLOUDINARY_API_KEY: apiKey, CLOUDINARY_API_SECRET: secret } = process.env;
  if (!cloudName || !apiKey || !secret) {
    return NextResponse.json({ error: "Cover uploads aren't configured yet." }, { status: 500 });
  }

  const params = { ...COVER_UPLOAD_PARAMS, timestamp: String(Math.floor(Date.now() / 1000)) };
  // Cloudinary signature: params sorted by key, joined as a=b&c=d, then the secret appended, SHA-1.
  const toSign = Object.entries(params)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join("&");
  const signature = createHash("sha1")
    .update(toSign + secret)
    .digest("hex");

  return NextResponse.json({ cloudName, apiKey, signature, ...params });
}
