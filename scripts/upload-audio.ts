/**
 * Upload listening audio to R2 from an audio folder that has a manifest.json:
 *   { "<book>": { "<test>": { "<part>": { "title": "...", "src": "cambridge-10/test-1/part-1.mp3" } } } }
 * Each file goes to <src> at the bucket root. Files already in R2 with the same size are skipped,
 * so a failed run can simply be re-run.
 *
 *   npm run listening:upload -- ~/Downloads/ielts-audio            # every book
 *   npm run listening:upload -- ~/Downloads/ielts-audio 18 21      # only books 18 and 21
 */
import { createReadStream } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { HeadObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { audioKeyFor, r2, r2Bucket } from "@/lib/listening/r2";

type Manifest = Record<string, Record<string, Record<string, { title: string; src: string }>>>;

async function remoteSize(key: string): Promise<number | null> {
  try {
    return (await r2().send(new HeadObjectCommand({ Bucket: r2Bucket(), Key: key }))).ContentLength ?? null;
  } catch {
    return null;
  }
}

async function main() {
  const [dir, ...books] = process.argv.slice(2);
  if (!dir) throw new Error("Usage: npm run listening:upload -- <audio folder with manifest.json> [book ...]");
  const manifest = JSON.parse(await readFile(path.join(dir, "manifest.json"), "utf8")) as Manifest;

  for (const [book, tests] of Object.entries(manifest)) {
    if (books.length && !books.includes(book)) continue;
    for (const [test, parts] of Object.entries(tests)) {
      for (const [part, { src }] of Object.entries(parts)) {
        const key = audioKeyFor(Number(book), Number(test), Number(part));
        // The player derives keys from book/test/part, so the manifest must follow the same layout.
        if (src !== key) throw new Error(`✗ ${src}: expected cambridge-${book}/test-${test}/part-${part}.mp3`);
        const file = path.join(dir, src);
        const { size } = await stat(file);
        if ((await remoteSize(key)) === size) {
          console.log(`· ${key} already uploaded`);
          continue;
        }
        await r2().send(
          new PutObjectCommand({
            Bucket: r2Bucket(),
            Key: key,
            Body: createReadStream(file),
            ContentLength: size,
            ContentType: "audio/mpeg",
            CacheControl: "private, max-age=3600",
          })
        );
        console.log(`✓ ${src} → ${key} (${(size / 1e6).toFixed(1)} MB)`);
      }
    }
  }
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
