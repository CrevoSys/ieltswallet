// Browser-side profile cache shared by Navbar and Pricing, so one page load = one /api/user/profile call.
export type ClientProfile = { email?: string; plan?: string; credits?: number; renewalDate?: string; onboardingData?: { completed?: boolean }; hasPassword?: boolean };

const TTL_MS = 60_000;
let cache: { email: string; at: number; promise: Promise<ClientProfile | null> } | null = null;

export function getProfile(email: string): Promise<ClientProfile | null> {
  if (cache && cache.email === email && Date.now() - cache.at < TTL_MS) return cache.promise;
  const promise = fetch("/api/user/profile")
    .then((res) => (res.ok ? res.json() : null))
    .catch((error) => {
      console.error("Error fetching user data:", error);
      return null;
    });
  cache = { email, at: Date.now(), promise };
  // Don't keep a failed result for the whole TTL.
  promise.then((data) => { if (!data && cache?.promise === promise) cache = null; });
  return promise;
}

/** Call after the profile changes (edit, purchase) so the next read is fresh. */
export function clearProfileCache() {
  cache = null;
}
