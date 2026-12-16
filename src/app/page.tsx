import { Suspense } from "react";
import { SessionStatus } from "@/app/_components/session-status";

export default function Home() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 p-8">
      <h1 className="text-2xl font-semibold">ClaudeX</h1>
      <p>
        Two AI agents check each other&apos;s work against your checklist, and a
        human gives the final approval.
      </p>
      <Suspense fallback={<p>Loading…</p>}>
        <SessionStatus />
      </Suspense>
    </main>
  );
}
