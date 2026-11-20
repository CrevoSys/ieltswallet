import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import clientPromise from "@/lib/mongodb-client";
import bcrypt from "bcryptjs";
import { Adapter } from "next-auth/adapters";
import { syncUserData } from "@/lib/user-service";
import { rateLimit, clientIp } from "@/lib/rate-limit";

// Same message for unknown email and wrong password, so attackers cannot tell which emails exist.
const INVALID_LOGIN = "Invalid email or password";

export const authOptions: NextAuthOptions = {
  adapter: MongoDBAdapter(clientPromise) as Adapter,
  providers: [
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
        // 10 attempts per 15 min per IP+email slows down password guessing.
        if (!rateLimit(`login:${clientIp(req?.headers)}:${email.toLowerCase()}`, 10, 15 * 60 * 1000)) {
          throw new Error("Too many login attempts. Please try again in 15 minutes.");
        }

        const client = await clientPromise;
        const db = client.db();
        // New accounts are stored lowercase; older ones may keep their original casing.
        const user = await db.collection("users").findOne({
          email: { $in: [email, email.toLowerCase()] },
        });

        if (!user || !user.password) {
          throw new Error(INVALID_LOGIN);
        }

        const isPasswordCorrect = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (!isPasswordCorrect) {
          throw new Error(INVALID_LOGIN);
        }

        const syncedUser = await syncUserData(user.email);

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
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role || "Individual";
        token.credits = (user as { credits?: number }).credits ?? 5;
        token.plan = (user as { plan?: string }).plan ?? 'Free';
        token.renewalDate = (user as { renewalDate?: Date }).renewalDate ?? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      }
      // Re-read the DB only when the client asks (update()); authorize() already synced on sign-in.
      if (token.email && trigger === "update") {
        try {
          const syncedUser = await syncUserData(token.email);
          if (syncedUser) {
            token.role = syncedUser.role || token.role || "Individual";
            token.credits = syncedUser.credits ?? (token.credits as number) ?? 5;
            token.plan = syncedUser.plan || (token.plan as string) || "Free";
            token.renewalDate = syncedUser.renewalDate || (token.renewalDate as Date);
          }
        } catch (err) {
          console.error("JWT syncUserData error:", err);
        }
      }
      if (trigger === "update" && session) {
        if (session.role) token.role = session.role;
        if (session.credits !== undefined) token.credits = session.credits;
        if (session.plan) token.plan = session.plan;
        if (session.user?.name) token.name = session.user.name;
        if (session.user?.image) token.picture = session.user.image;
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
    async createUser({ user }) {
      if (user.email) {
        await syncUserData(user.email);
      }
    },
    async signIn({ user }) {
      if (user.email) {
        await syncUserData(user.email, {
          name: user.name ?? undefined,
          image: user.image ?? undefined,
        });
      }
    }
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
};





