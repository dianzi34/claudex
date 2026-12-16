import { Suspense } from "react";
import { SessionStatus } from "@/app/_components/session-status";

export default function Home() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 p-8">
      <h1 className="text-3xl font-semibold">ClaudeX</h1>
      <p className="text-lg text-[#4a4760]">
        Two AI agents check each other&apos;s work against your checklist, and a
        human gives the final approval.
      </p>
      <ul className="grid gap-3 sm:grid-cols-3">
        <li className="rounded-xl bg-[#fbeee7] p-4 text-sm">
          <b className="block text-[#b45a32]">One writes</b>
          Claude or Codex drafts the result.
        </li>
        <li className="rounded-xl bg-[#e3f5ef] p-4 text-sm">
          <b className="block text-[#0b7a5f]">The other reviews</b>
          Every checklist item gets a pass or fail, with a reason.
        </li>
        <li className="rounded-xl bg-[#ecebfb] p-4 text-sm">
          <b className="block text-[#5b4bd6]">You decide</b>
          Revisions are capped, and only the owner approves.
        </li>
      </ul>
      <Suspense fallback={<p>Loading…</p>}>
        <SessionStatus />
      </Suspense>
    </main>
  );
}
