// Pure auth decisions, kept free of DB/next-auth imports so `node --test` can check them.

export const isBcrypt = (stored: string) => /^\$2[aby]\$/.test(stored);

// A stored value that looks like some other hash (MD5/SHA hex, $argon2..., etc.) must never be
// compared as plain text, or knowing the hash alone would be enough to log in.
export const looksLikeOtherHash = (stored: string) => stored.startsWith("$") || /^[a-f0-9]{32,128}$/i.test(stored);

/** A session is revoked when the user is gone or the password changed after the session signed in. */
export function isSessionRevoked(user: { passwordChangedAt?: Date | string } | null, authAt: number | undefined) {
  if (!user) return true;
  const changedAt = user.passwordChangedAt ? new Date(user.passwordChangedAt).getTime() : 0;
  return changedAt > (authAt ?? 0);
}

// LoginForm matches this exact text to open the verification-code screen.
export const EMAIL_NOT_VERIFIED = "Please verify your email first.";
