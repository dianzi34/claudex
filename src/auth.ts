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
