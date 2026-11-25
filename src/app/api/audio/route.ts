import { NextResponse } from "next/server";
import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { audioKey } from "@/lib/audio";

const EXPIRES_S = 60 * 60;
let client: S3Client | undefined;

function inRange(v: string | null, min: number, max: number): number | null {
  const n = Number(v);
  return v && /^\d+$/.test(v) && n >= min && n <= max ? n : null;
}

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const book = inRange(q.get("book"), 10, 21);
  const test = inRange(q.get("test"), 1, 4);
  const part = inRange(q.get("part"), 1, 4);
  if (book === null || test === null || part === null) {
    return NextResponse.json({ error: "book must be 10–21, test 1–4, part 1–4" }, { status: 400 });
  }

  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME } = process.env;
  if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET_NAME) {
    console.error("/api/audio: R2 env vars are not set");
    return NextResponse.json({ error: "Audio is not configured" }, { status: 503 });
  }
  client ??= new S3Client({
    region: "auto",
    endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
  });

  try {
    const url = await getSignedUrl(client, new GetObjectCommand({ Bucket: R2_BUCKET_NAME, Key: audioKey(book, test, part) }), {
      expiresIn: EXPIRES_S,
    });
    return NextResponse.json({ url }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (err) {
    console.error("/api/audio presign failed:", err);
    return NextResponse.json({ error: "Audio unavailable" }, { status: 500 });
  }
}
