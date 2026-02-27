import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import GithubProvider from "next-auth/providers/github";
import CredentialsProvider from "next-auth/providers/credentials";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import clientPromise from "@/lib/mongodb-client";
import bcrypt from "bcryptjs";
import { Adapter } from "next-auth/adapters";

interface UserUpdateData {
  credits?: number;
  renewalDate?: Date;
  plan?: string;
  lastLogin?: Date;
  name?: string;
  image?: string;
}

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

        // Initialize missing subscription fields for existing users
        let needsUpdate = false;
        const updateData: UserUpdateData = {};
        
        if (user.credits === undefined) {
          updateData.credits = 5;
          needsUpdate = true;
        }
        if (!user.renewalDate) {
          updateData.renewalDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
          needsUpdate = true;
        }
        if (!user.plan) {
          updateData.plan = 'Free';
          needsUpdate = true;
        }

        if (needsUpdate) {
          await db.collection("users").updateOne(
            { _id: user._id },
            { $set: updateData }
          );
        }

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          role: user.role,
          credits: updateData.credits ?? user.credits,
          plan: updateData.plan ?? user.plan,
          renewalDate: updateData.renewalDate ?? user.renewalDate,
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
      const client = await clientPromise;
      const db = client.db();
      // Initialize default fields for new OAuth users
      await db.collection("users").updateOne(
        { email: user.email },
        {
          $set: {
            credits: 5,
            plan: 'Free',
            renewalDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            lastLogin: new Date()
          }
        }
      );
    },
    async signIn({ user }) {
      const client = await clientPromise;
      const db = client.db();
      
      const existingUser = await db.collection("users").findOne({ email: user.email });
      if (!existingUser) return;

      const updateData: UserUpdateData = {
        lastLogin: new Date(),
      };

      // Sync name and image from provider if available
      if (user.name) updateData.name = user.name;
      if (user.image) updateData.image = user.image;

      // Ensure default fields exist
      if (existingUser.credits === undefined) updateData.credits = 5;
      if (!existingUser.plan) updateData.plan = 'Free';
      if (!existingUser.renewalDate) {
        updateData.renewalDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      }

      await db.collection("users").updateOne(
        { email: user.email },
        { $set: updateData }
      );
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




