import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";

/**
 * Auth.js: GitHub sign-in with a JWT session (no database session table).
 * Reads AUTH_SECRET, AUTH_GITHUB_ID and AUTH_GITHUB_SECRET from server env
 * vars only (see `.env.example`); none of them is NEXT_PUBLIC_.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [GitHub],
  session: { strategy: "jwt" },
});
