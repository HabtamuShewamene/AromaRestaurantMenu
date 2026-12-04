import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import prisma from "@/server/db/prisma";
import { hashPassword, verifyPassword } from "@/server/auth/password";

type AppRole = "ADMIN" | "CUSTOMER" | "CLIENT";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const normalizedEmail = credentials.email.toLowerCase().trim();
        const user = await prisma.user.findUnique({
          where: { email: normalizedEmail },
          select: {
            id: true,
            email: true,
            name: true,
            password: true,
            role: true,
          },
        });
        
        if (!user || !user.password) return null;

        const isPasswordCorrect = await verifyPassword(credentials.password, user.password);
        if (!isPasswordCorrect) return null;

        // Upgrade legacy bcrypt hashes to faster native scrypt once so future logins don't pay JS bcrypt cost
        if (!user.password.startsWith("scrypt:")) {
          try {
            const upgradedHash = await hashPassword(credentials.password);
            await prisma.user.update({
              where: { id: user.id },
              data: { password: upgradedHash },
            });
          } catch {
            // non-fatal
          }
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role as AppRole,
        };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as AppRole;
      }
      return session;
    }
  },
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
};
