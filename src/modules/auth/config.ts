import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { z } from "zod";
import { accountByEmail, allowAttempt } from "./dal";
import { verifyPassword } from "./password";

export const emailSchema = z.string().trim().toLowerCase().email().max(254);
export const passwordSchema = z.string().min(12).max(128);
const credentials = z.object({ email: emailSchema, password: passwordSchema });

export const authOptions: NextAuthOptions = {
  secret: process.env.AUTH_SECRET,
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 8 },
  providers: [CredentialsProvider({
    name: "Email and password",
    credentials: { email: { type: "email" }, password: { type: "password" } },
    async authorize(input) {
      const result = credentials.safeParse(input);
      if (!result.success) return null;
      try {
        if (!await allowAttempt("login", result.data.email, 10)) return null;
        const user = await accountByEmail(result.data.email);
        const valid = await verifyPassword(result.data.password, user?.passwordHash);
        if (!valid || !user || user.disabled || !user.emailVerified) return null;
        return { id: user.id, email: user.email, name: user.name, version: user.sessionVersion };
      } catch {
        console.error("Credential validation is temporarily unavailable");
        return null;
      }
    },
  })],
  callbacks: {
    jwt({ token, user }) {
      if (user && "version" in user) token.version = user.version;
      return token;
    },
    session({ session, token }) {
      return { ...session, accountId: token.sub, version: token.version };
    },
  },
};
