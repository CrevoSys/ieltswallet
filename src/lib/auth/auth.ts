import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import FacebookProvider from "next-auth/providers/facebook";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import { getMongoClient } from "@/lib/db/mongodb-client";
import bcrypt from "bcryptjs";
import { timingSafeEqual } from "crypto";
import { Adapter } from "next-auth/adapters";
import { ObjectId } from "mongodb";
import { syncUserData, getUserProfile } from "@/lib/auth/user-service";
import { isLimited, recordFailure, clientIp } from "@/lib/auth/rate-limit";
import { isBcrypt, looksLikeOtherHash, isSessionRevoked, EMAIL_NOT_VERIFIED } from "@/lib/auth/password-rules";

// Same message for unknown email and wrong password, so attackers cannot tell which emails exist.
const INVALID_LOGIN = "Invalid email or password";
// Shown instead of raw DB errors (next-auth passes authorize()'s error message straight to the form).
const LOGIN_WINDOW_MS = 15 * 60 * 1000; // failed-login counting window
const LOGIN_UNAVAILABLE = "Couldn't sign in right now. Please try again in a moment.";


function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

// Compared against when the email is unknown, so both paths take the same bcrypt time (no email probing by timing).
// Precomputed bcrypt (cost 10) of a throwaway string: hashSync at import blocked every cold start.
const DUMMY_HASH = "$2b$10$/gP43BUIbotk638uvgG1gOrigk0gqwsPuL.5HGSw7vlqs8bILRkqm";

const SESSION_MAX_AGE = 7 * 24 * 60 * 60; // seconds; renewed while the user stays active
// A revoked session (password changed / reset, account taken over) keeps working for up to this long:
// the DB is re-checked at most this often per session, on the next request. Once it fails, next-auth clears
// the session cookie, and the middleware (which only decodes the JWT) then sends the user to /login.
// shortcut: one indexed findOne per active user per minute; set to 0 for instant logout if that matters more.
const RECHECK_MS = 60 * 1000;

export const authOptions: NextAuthOptions = {
  adapter: MongoDBAdapter(getMongoClient) as Adapter,
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      // Google verifies emails, so an existing email/password account can safely be linked.
      allowDangerousEmailAccountLinking: true,
    }),
    FacebookProvider({
      clientId: process.env.FACEBOOK_CLIENT_ID!,
      clientSecret: process.env.FACEBOOK_CLIENT_SECRET!,
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Please enter your email and password");
        }

        const email = credentials.email.trim();
        const emailKey = email.toLowerCase();
        // Per IP+email stops one attacker; per email alone stops one spread across many IPs.
        // The per-email cap is higher so an attacker can't easily lock a real user out.
        // Only wrong passwords count, so a user who logs in often never hits these.
        const limitKeys = [`login:${clientIp(req?.headers)}:${emailKey}`, `login-email:${emailKey}`];
        if (isLimited(limitKeys[0], 10) || isLimited(limitKeys[1], 30)) {
          throw new Error("Too many login attempts. Please try again in 15 minutes.");
        }

        let user, syncedUser;
        try {
          const client = await getMongoClient();
          const db = client.db();
          // New accounts are stored lowercase; older ones may keep any casing, so match case-insensitively
          // (same collation as register/forgot/reset). If two accounts differ only by case, prefer the exact one.
          const matches = await db
            .collection("users")
            .find({ email }, { collation: { locale: "en", strength: 2 } })
            .limit(2)
            .toArray();
          user = matches.find((u) => u.email === email) ?? matches.find((u) => u.email === emailKey) ?? matches[0];

          if (!user || !user.password) {
            await bcrypt.compare(credentials.password, DUMMY_HASH);
            throw new Error(INVALID_LOGIN);
          }

          const isHashed = isBcrypt(user.password);
          // Legacy accounts may hold a plain-text password: accept it once, then store the bcrypt hash.
          const isPasswordCorrect = isHashed
            ? await bcrypt.compare(credentials.password, user.password)
            : !looksLikeOtherHash(user.password) && safeEqual(credentials.password, user.password);

          if (!isPasswordCorrect) {
            throw new Error(INVALID_LOGIN);
          }

          // Only checked after the password, so this message doesn't reveal which emails exist.
          // null = signed up after verification was added and not verified yet; older accounts have no field.
          if (user.emailVerified === null) {
            throw new Error(EMAIL_NOT_VERIFIED);
          }

          if (!isHashed) {
            await db.collection("users").updateOne(
              { _id: user._id },
              { $set: { password: await bcrypt.hash(credentials.password, 10) } }
            );
          }

          // Password is already accepted: a sync failure must not fail the login, so fall back to the stored values.
          syncedUser = await syncUserData(user.email).catch((err) => {
            console.error("Login sync error:", err);
            return null;
          });
        } catch (err) {
          // Our own messages go to the user as-is; anything else is a DB/driver error: log it, show a friendly one.
          if (err instanceof Error && err.message === INVALID_LOGIN) {
            for (const key of limitKeys) recordFailure(key, LOGIN_WINDOW_MS);
            throw err;
          }
          if (err instanceof Error && err.message === EMAIL_NOT_VERIFIED) throw err;
          console.error("Login error:", err);
          throw new Error(LOGIN_UNAVAILABLE);
        }

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          role: user.role,
          credits: syncedUser?.credits ?? user.credits,
          plan: syncedUser?.plan ?? user.plan,
          renewalDate: syncedUser?.renewalDate ?? user.renewalDate,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role || "Individual";
        token.credits = (user as { credits?: number }).credits ?? 5;
        token.plan = (user as { plan?: string }).plan ?? 'Free';
        token.renewalDate = (user as { renewalDate?: Date }).renewalDate ?? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        token.authAt = Date.now();
        token.checkedAt = Date.now();
        return token;
      }

      const isUpdate = trigger === "update";
      if (!token.email || (!isUpdate && Date.now() - (token.checkedAt ?? 0) < RECHECK_MS)) {
        return token;
      }

      // Values always come from the DB, never from the client's update() payload,
      // so nobody can give themselves a plan, credits or role from the browser console.
      let dbUser;
      try {
        dbUser = isUpdate ? await syncUserData(token.email) : await getUserProfile(token.email);
      } catch (err) {
        // A DB hiccup must not log everyone out; try again on the next request.
        console.error("JWT user check error:", err);
        return token;
      }

      if (!dbUser || isSessionRevoked(dbUser, token.authAt)) {
        // Throwing makes next-auth clear the session cookie.
        throw new Error("Session revoked");
      }

      token.checkedAt = Date.now();
      if (isUpdate) {
        token.role = dbUser.role || token.role || "Individual";
        token.credits = dbUser.credits ?? token.credits ?? 5;
        token.plan = dbUser.plan || token.plan || "Free";
        token.renewalDate = dbUser.renewalDate || token.renewalDate;
        if (dbUser.name) token.name = dbUser.name;
        if (dbUser.image) token.picture = dbUser.image;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = (token.role as string) || "Individual";
        session.user.credits = (token.credits as number) ?? 5;
        session.user.plan = (token.plan as string) || "Free";
        session.user.renewalDate = token.renewalDate as Date;
        if (token.name) session.user.name = token.name as string;
        if (token.picture) session.user.image = token.picture as string;
      }
      return session;
    },
  },
  events: {
    // Fires when Google links to an account that already exists with the same email. That account's
    // password was never proven to belong to the email owner (no email verification), so someone may
    // have pre-registered it: drop the password and log out every existing session.
    async linkAccount({ user }) {
      if (!ObjectId.isValid(user.id)) return;
      const db = (await getMongoClient()).db();
      await db.collection("users").updateOne(
        { _id: new ObjectId(user.id), password: { $exists: true }, emailVerified: null },
        { $unset: { password: "" }, $set: { emailVerified: new Date(), passwordChangedAt: new Date() } }
      );
    },
    async createUser({ user }) {
      // Created through Google/Facebook, which already verified the email.
      if (ObjectId.isValid(user.id)) {
        const db = (await getMongoClient()).db();
        await db.collection("users").updateOne(
          { _id: new ObjectId(user.id), emailVerified: null },
          { $set: { emailVerified: new Date() } }
        );
      }
      if (user.email) {
        await syncUserData(user.email);
      }
    },
    async signIn({ user, account }) {
      // Credentials logins were already synced in authorize().
      if (!user.email || account?.provider === "credentials") return;
      try {
        await syncUserData(user.email, {
          name: user.name ?? undefined,
          image: user.image ?? undefined,
        });
      } catch (err) {
        // The user is already signed in; a failed profile sync must not turn that into a 500.
        console.error("Sign-in sync error:", err);
      }
    }
  },
  pages: {
    signIn: "/login",
    // OAuth failures come back to the login page as ?error=<code>, which shows a message.
    error: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: SESSION_MAX_AGE,
  },
  secret: process.env.NEXTAUTH_SECRET,
};





