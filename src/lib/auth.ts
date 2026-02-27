import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import GithubProvider from "next-auth/providers/github";
import CredentialsProvider from "next-auth/providers/credentials";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import clientPromise from "@/lib/mongodb-client";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { Adapter } from "next-auth/adapters";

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

        await connectDB();
        const user = await User.findOne({ email: credentials.email });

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

        // Initialize missing subscription fields for existing users
        let needsUpdate = false;
        if (user.credits === undefined) {
          user.credits = 5;
          needsUpdate = true;
        }
        if (!user.renewalDate) {
          user.renewalDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
          needsUpdate = true;
        }
        if (!user.plan) {
          user.plan = 'Free';
          needsUpdate = true;
        }

        if (needsUpdate) {
          await user.save();
        }

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          role: user.role,
          credits: user.credits,
          plan: user.plan,
          renewalDate: user.renewalDate,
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
      }
      return session;
    },
  },
  events: {
    async createUser({ user }) {
      await connectDB();
      // Initialize credits and renewalDate for OAuth users
      await User.findByIdAndUpdate(user.id, {
        $set: {
          credits: 5,
          plan: 'Free',
          renewalDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        }
      });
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


