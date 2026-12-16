import Link from "next/link";
import { connection } from "next/server";
import { auth, signIn, signOut } from "@/auth";

/** Sign-in / sign-out control; reads the session, so render it in Suspense. */
export async function SessionStatus() {
  await connection(); // per-request: Auth.js uses crypto, never prerender it
  const session = await auth();

  if (!session?.user) {
    return (
      <form
        action={async () => {
          "use server";
          await signIn("github");
        }}
      >
        <button
          type="submit"
          className="rounded-lg bg-[#1e1b2e] px-4 py-2 text-white"
        >
          Sign in with GitHub
        </button>
      </form>
    );
  }

  return (
    <form
      className="flex items-center gap-3"
      action={async () => {
        "use server";
        await signOut();
      }}
    >
      <span>Signed in as {session.user.name ?? session.user.email}</span>
      <Link href="/tasks" className="underline">
        Tasks
      </Link>
      <button
        type="submit"
        className="rounded-lg bg-[#1e1b2e] px-4 py-2 text-white"
      >
        Sign out
      </button>
    </form>
  );
}
