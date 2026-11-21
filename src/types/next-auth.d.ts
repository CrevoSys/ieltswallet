import { DefaultSession } from "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      role?: string | null
      credits?: number
      plan?: string
      renewalDate?: Date
    } & DefaultSession["user"]
  }

  interface User {
    role?: string | null
    credits?: number
    plan?: string
    renewalDate?: Date
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string
    /** ms timestamp of sign-in; sessions older than passwordChangedAt are rejected */
    authAt?: number
    /** ms timestamp of the last DB check */
    checkedAt?: number
    role?: string | null
    credits?: number
    plan?: string
    renewalDate?: Date
  }
}

