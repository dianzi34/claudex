import NextAuth from "next-auth";
import type { Provider } from "next-auth/providers";
import Credentials from "next-auth/providers/credentials";
import GitHub from "next-auth/providers/github";
import { e2eLoginEnabled } from "@/infra/auth/e2e-login";

const providers: Provider[] = [GitHub];

// Test-only sign-in for the Playwright E2E tests (PRD AC-47). Off unless
// E2E_TEST_LOGIN=1, and never on Vercel or in live mode.
if (e2eLoginEnabled(process.env)) {
  providers.push(
    Credentials({
      id: "e2e",
      name: "E2E test login",
      credentials: { username: { label: "Username" } },
      authorize(credentials) {
        const username = String(credentials?.username ?? "").trim();
        if (!/^[a-z0-9-]{1,32}$/.test(username)) return null;
        return { id: `e2e-${username}`, name: username };
      },
    }),
  );
}

/**
 * Auth.js: GitHub sign-in with a JWT session (no database session table).
 * Reads AUTH_SECRET, AUTH_GITHUB_ID and AUTH_GITHUB_SECRET from server env
 * vars only (see `.env.example`); none of them is NEXT_PUBLIC_.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  providers,
  session: { strategy: "jwt" },
  callbacks: {
    // Members are keyed by GitHub login (lower case), so admins can invite
    // someone by username before their first sign-in (PRD Section 6, #37).
    jwt({ token, profile }) {
      if (profile && typeof profile.login === "string") {
        token.login = profile.login.toLowerCase();
      }
      return token;
    },
    session({ session, token }) {
      const id = typeof token.login === "string" ? token.login : token.sub;
      if (id && session.user) session.user.id = id;
      return session;
    },
  },
});
