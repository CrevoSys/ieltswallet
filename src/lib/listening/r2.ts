import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export const AUDIO_URL_TTL_S = 60 * 60;

function env(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var ${name}`);
  return v;
}

let client: S3Client | null = null;

export function r2(): S3Client {
  client ??= new S3Client({
    region: "auto",
    endpoint: `https://${env("R2_ACCOUNT_ID")}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: env("R2_ACCESS_KEY_ID"), secretAccessKey: env("R2_SECRET_ACCESS_KEY") },
  });
  return client;
}

export const r2Bucket = () => env("R2_BUCKET");

// Same layout as the audio folder's manifest.json src paths (bucket root).
export const audioKeyFor = (book: number, testNumber: number, part: number) =>
  `cambridge-${book}/test-${testNumber}/part-${part}.mp3`;

export function presignAudio(key: string): Promise<string> {
  return getSignedUrl(r2(), new GetObjectCommand({ Bucket: r2Bucket(), Key: key }), { expiresIn: AUDIO_URL_TTL_S });
}
