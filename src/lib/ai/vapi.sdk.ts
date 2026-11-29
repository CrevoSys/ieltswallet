import type Vapi from "@vapi-ai/web";

let vapiPromise: Promise<Vapi> | null = null;

/**
 * Loads the Vapi SDK (and its Daily.co WebRTC dependency) on first use, so pages that
 * import this file don't ship or compile it up front. Browser-only.
 */
export function getVapiClient(): Promise<Vapi> {
  if (!vapiPromise) {
    vapiPromise = import("@vapi-ai/web").then(
      ({ default: VapiClient }) => new VapiClient(process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY || "")
    );
    // Allow a retry if the chunk failed to load (e.g. flaky network).
    vapiPromise.catch(() => {
      vapiPromise = null;
    });
  }
  return vapiPromise;
}
