import NextAuth, { type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";

export type TenantInfo = {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  plan: { code: string; name: string; whatsapp: boolean };
};

declare module "next-auth" {
  interface Session {
    accessToken: string;
    user: { id: string; role: string; tenant: TenantInfo | null } & DefaultSession["user"];
  }
  interface User {
    role?: string;
    accessToken?: string;
    tenant?: TenantInfo | null;
  }
}

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:4000/api/v1";

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 5 }, // same lifetime as the backend token
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(credentials) {
        const res = await fetch(`${BACKEND_URL}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: credentials?.email, password: credentials?.password })
        });
        if (!res.ok) return null;
        const data = await res.json();
        return {
          id: data.user.id,
          name: data.user.name,
          email: data.user.email,
          role: data.user.role,
          tenant: data.tenant,
          accessToken: data.token
        };
      }
    })
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.accessToken = user.accessToken;
        token.role = user.role;
        token.tenant = user.tenant ?? null;
      }
      return token;
    },
    session({ session, token }) {
      session.accessToken = token.accessToken as string;
      session.user.id = token.sub as string;
      session.user.role = token.role as string;
      session.user.tenant = (token.tenant as TenantInfo | null) ?? null;
      return session;
    }
  }
});
