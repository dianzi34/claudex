"use client";

import { useActionState, useEffect, useRef } from "react";
import {
  commentAction,
  decideAction,
  runStepAction,
  type ActionState,
} from "@/app/tasks/[id]/actions";

const field = "w-full rounded border border-gray-300 px-2 py-1";

function Message({ state }: { state: ActionState }) {
  return state.error ? (
    <p role="alert" className="text-sm text-red-700">
      {state.error}
    </p>
  ) : null;
}

export function DecisionForm({ taskId }: { taskId: string }) {
  const [state, action, pending] = useActionState(
    decideAction.bind(null, taskId),
    {},
  );
  return (
    <form
      action={action}
      aria-label="Owner decision"
      className="flex flex-col gap-2 rounded border border-gray-200 p-4"
    >
      <h2 className="text-lg font-semibold">Your decision</h2>
      <label className="flex flex-col gap-1">
        Reason (required to reject)
        <textarea name="reason" rows={2} className={field} />
      </label>
      <div className="flex gap-2">
        <button
          type="submit"
          name="decision"
          value="approve"
          disabled={pending}
          className="rounded bg-green-700 px-4 py-2 text-white disabled:opacity-50"
        >
          Approve
        </button>
        <button
          type="submit"
          name="decision"
          value="reject"
          disabled={pending}
          className="rounded bg-red-700 px-4 py-2 text-white disabled:opacity-50"
        >
          Reject
        </button>
      </div>
      <Message state={state} />
    </form>
  );
}

export function CommentForm({
  taskId,
  versionIndexes,
}: {
  taskId: string;
  versionIndexes: readonly number[];
}) {
  const [state, action, pending] = useActionState(
    commentAction.bind(null, taskId),
    {},
  );
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.done) formRef.current?.reset();
  }, [state.done]);

  return (
    <form
      ref={formRef}
      action={action}
      aria-label="Add comment"
      className="flex flex-col gap-2"
    >
      <label className="flex flex-col gap-1">
        On version
        <select
          name="versionIndex"
          defaultValue={versionIndexes.at(-1)}
          className={field}
        >
          {versionIndexes.map((index) => (
            <option key={index} value={index}>
              Version {index + 1}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1">
        Comment
        <textarea name="body" rows={2} className={field} />
      </label>
      <label className="flex flex-col gap-1">
        Suggest a checklist item (optional)
        <input name="suggestedItem" className={field} />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="self-start rounded bg-black px-4 py-2 text-white disabled:opacity-50"
      >
        Comment
      </button>
      <Message state={state} />
    </form>
  );
}

export function RunStepForm({
  taskId,
  label,
}: {
  taskId: string;
  label: string;
}) {
  const [state, action, pending] = useActionState(
    runStepAction.bind(null, taskId),
    {},
  );
  return (
    <form
      action={action}
      aria-label="Run next step"
      aria-busy={pending}
      className="flex flex-col gap-2 rounded border border-gray-200 p-4"
    >
      <button
        type="submit"
        disabled={pending}
        className="self-start rounded bg-black px-4 py-2 text-white disabled:opacity-50"
      >
        {pending ? "Running…" : label}
      </button>
      <Message state={state} />
    </form>
  );
}
