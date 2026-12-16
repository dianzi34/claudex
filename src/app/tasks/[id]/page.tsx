import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CommentForm, DecisionForm, RunStepForm } from "@/app/tasks/[id]/forms";
import { roleSummary, STATE_LABEL } from "@/app/tasks/labels";
import { authorize } from "@/domain/auth";
import { assignRoles } from "@/domain/roles";
import type { Task, Version } from "@/domain/ports";
import { currentActor } from "@/infra/auth/current-actor";
import { getContainer } from "@/infra/container";

function VersionCard({ task, version }: { task: Task; version: Version }) {
  return (
    <article className="flex flex-col gap-2 rounded border border-gray-200 p-3">
      <h3 className="font-semibold">Version {version.index + 1}</h3>
      <p className="text-sm text-gray-600">
        Written by {version.writer} · reviewed by{" "}
        {version.reviewer ?? "nobody yet"}
      </p>
      <pre className="whitespace-pre-wrap rounded bg-gray-50 p-2 text-sm">
        {version.content}
      </pre>
      {version.verdicts ? (
        <table className="text-left text-sm">
          <thead>
            <tr>
              <th className="pr-2">Checklist item</th>
              <th className="pr-2">Result</th>
              <th>Reason</th>
            </tr>
          </thead>
          <tbody>
            {version.verdicts.map((verdict) => (
              <tr key={verdict.itemId}>
                <td className="pr-2">
                  {task.checklist.find((item) => item.id === verdict.itemId)
                    ?.text ?? verdict.itemId}
                </td>
                <td
                  className={`pr-2 ${verdict.pass ? "text-green-700" : "text-red-700"}`}
                >
                  {verdict.pass ? "Pass" : "Fail"}
                </td>
                <td>{verdict.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="text-sm text-gray-600">Not reviewed yet.</p>
      )}
    </article>
  );
}

function Compare({
  task,
  a,
  b,
}: {
  task: Task;
  a: number | null;
  b: number | null;
}) {
  const options = task.versions.map((v) => (
    <option key={v.index} value={v.index}>
      Version {v.index + 1}
    </option>
  ));
  const left = task.versions.find((v) => v.index === a);
  const right = task.versions.find((v) => v.index === b);
  return (
    <section aria-labelledby="compare" className="flex flex-col gap-2">
      <h2 id="compare" className="text-lg font-semibold">
        Compare versions
      </h2>
      <form className="flex items-end gap-2">
        <label className="flex flex-col">
          Left
          <select
            name="a"
            defaultValue={a ?? 0}
            className="rounded border px-2 py-1"
          >
            {options}
          </select>
        </label>
        <label className="flex flex-col">
          Right
          <select
            name="b"
            defaultValue={b ?? task.versions.length - 1}
            className="rounded border px-2 py-1"
          >
            {options}
          </select>
        </label>
        <button type="submit" className="rounded border px-3 py-1">
          Compare
        </button>
      </form>
      {left && right ? (
        <div className="grid grid-cols-2 gap-3">
          <VersionCard task={task} version={left} />
          <VersionCard task={task} version={right} />
        </div>
      ) : null}
    </section>
  );
}

function index(value: string | string[] | undefined): number | null {
  const n = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(n) && n >= 0 ? n : null;
}

async function TaskDetail({ params, searchParams }: PageProps<"/tasks/[id]">) {
  await connection();
  const { id } = await params;
  const query = await searchParams;
  const actor = await currentActor();
  if (!actor) redirect(`/api/auth/signin?callbackUrl=%2Ftasks%2F${id}`);

  const task = await getContainer().tasks.get(id);
  if (!task || !authorize(actor, "task:view", { teamId: task.teamId })) {
    notFound();
  }
  const isOwner = authorize(actor, "task:decide", {
    teamId: task.teamId,
    ownerId: task.ownerId,
  });
  const { workflow } = task;
  const runLabel = nextStepLabel(task);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <Link href="/tasks" className="text-sm underline">
          ← All tasks
        </Link>
        <h1 className="text-2xl font-semibold">{task.title}</h1>
        <p className="text-sm text-gray-600">
          <span className="rounded bg-gray-100 px-2 py-0.5">
            {STATE_LABEL[workflow.state]}
          </span>{" "}
          · round {workflow.revisionRound + 1} of {workflow.maxRevisions + 1} ·{" "}
          {roleSummary(task)}
          {workflow.reachedCap ? " · round limit reached" : ""}
        </p>
        <p>{workflow.description}</p>
        {workflow.rejectionReason ? (
          <p className="text-red-700">Rejected: {workflow.rejectionReason}</p>
        ) : null}
        {workflow.lastWorkerError ? (
          <p role="alert" className="text-red-700">
            Last agent error ({workflow.workerFailures}):{" "}
            {workflow.lastWorkerError}
          </p>
        ) : null}
      </header>

      <section aria-labelledby="checklist">
        <h2 id="checklist" className="text-lg font-semibold">
          Checklist
        </h2>
        <ol className="list-decimal pl-6">
          {task.checklist.map((item) => (
            <li key={item.id}>{item.text}</li>
          ))}
        </ol>
      </section>

      {isOwner && runLabel ? (
        <RunStepForm taskId={task.id} label={runLabel} />
      ) : null}

      {isOwner && workflow.state === "awaiting_human" ? (
        <DecisionForm taskId={task.id} />
      ) : null}

      <section aria-labelledby="versions" className="flex flex-col gap-3">
        <h2 id="versions" className="text-lg font-semibold">
          Versions
        </h2>
        {task.versions.length === 0 ? (
          <p>No versions yet.</p>
        ) : (
          task.versions.map((version) => (
            <VersionCard key={version.index} task={task} version={version} />
          ))
        )}
      </section>

      {task.versions.length >= 2 ? (
        <Compare task={task} a={index(query.a)} b={index(query.b)} />
      ) : null}

      <section aria-labelledby="comments" className="flex flex-col gap-3">
        <h2 id="comments" className="text-lg font-semibold">
          Comments
        </h2>
        {task.comments.length === 0 ? <p>No comments yet.</p> : null}
        <ul className="flex flex-col gap-2">
          {task.comments.map((comment) => (
            <li key={comment.id} className="rounded border border-gray-200 p-2">
              <p className="text-sm text-gray-600">
                On version {comment.versionIndex + 1} ·{" "}
                {comment.authorId === actor.userId ? "you" : comment.authorId}
              </p>
              <p>{comment.body}</p>
              {comment.suggestedItem ? (
                <p className="text-sm">
                  Suggested checklist item: {comment.suggestedItem}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
        {task.versions.length > 0 ? (
          <CommentForm
            taskId={task.id}
            versionIndexes={task.versions.map((v) => v.index)}
          />
        ) : (
          <p className="text-sm text-gray-600">
            Comments open once there is a version.
          </p>
        )}
      </section>
    </div>
  );
}

export default function TaskPage(props: PageProps<"/tasks/[id]">) {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 p-8">
      <Suspense fallback={<p>Loading task…</p>}>
        <TaskDetail {...props} />
      </Suspense>
    </main>
  );
}

/** The run button's label, or null when no agent step is due. */
function nextStepLabel(task: Task): string | null {
  const { state, revisionRound } = task.workflow;
  const { writer, reviewer } = assignRoles(task.roleMode, revisionRound);
  const name = (agent: string) => (agent === "claude" ? "Claude" : "Codex");
  if (state === "pending" || state === "generating") {
    return `Run next step: ${name(writer)} writes`;
  }
  if (state === "revising") return `Run next step: ${name(writer)} revises`;
  if (state === "in_review") return `Run next step: ${name(reviewer)} reviews`;
  return null;
}
