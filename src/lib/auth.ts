import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import GithubProvider from "next-auth/providers/github";
import CredentialsProvider from "next-auth/providers/credentials";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import clientPromise from "@/lib/mongodb-client";
import bcrypt from "bcryptjs";
import { Adapter } from "next-auth/adapters";
import { syncUserData } from "@/lib/user-service";

export const authOptions: NextAuthOptions = {
  adapter: MongoDBAdapter(clientPromise) as Adapter,
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    GithubProvider({
      clientId: process.env.GITHUB_ID!,
      clientSecret: process.env.GITHUB_SECRET!,
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Please enter your email and password");
        }

        const client = await clientPromise;
        const db = client.db();
        const user = await db.collection("users").findOne({ email: credentials.email });

        if (!user || !user.password) {
          throw new Error("No user found with this email");
        }

        const isPasswordCorrect = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (!isPasswordCorrect) {
          throw new Error("Invalid password");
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
        token.role = user.role;
        token.credits = user.credits ?? 5;
        token.plan = user.plan ?? 'Free';
        token.renewalDate = user.renewalDate ?? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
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
        session.user.role = token.role as string;
        session.user.credits = token.credits as number;
        session.user.plan = token.plan as string;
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





