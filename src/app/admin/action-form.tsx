"use client";

import { useActionState, useEffect, useRef, type ReactNode } from "react";
import type { AdminState } from "@/app/admin/actions";

/**
 * A form bound to an admin server action. It shows "Saving…" while the
 * action runs, `doneMessage` after it succeeds and the error otherwise, so
 * a save that changes nothing on screen still gets visible feedback.
 */
export function ActionForm({
  action,
  label,
  className,
  resetOnDone = false,
  doneMessage = "Saved.",
  children,
}: {
  action: (previous: AdminState, form: FormData) => Promise<AdminState>;
  label: string;
  className?: string;
  resetOnDone?: boolean;
  doneMessage?: string;
  children: ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (resetOnDone && state.done) formRef.current?.reset();
  }, [resetOnDone, state.done]);

  let status: ReactNode = null;
  if (pending) {
    status = (
      <p role="status" className="text-sm text-gray-600">
        Saving…
      </p>
    );
  } else if (state.error) {
    status = (
      <p role="alert" className="text-sm text-red-700">
        {state.error}
      </p>
    );
  } else if (state.done) {
    status = (
      <p role="status" className="text-sm text-green-700">
        {doneMessage}
      </p>
    );
  }

  return (
    <form
      ref={formRef}
      action={formAction}
      aria-label={label}
      aria-busy={pending}
      className={className}
    >
      <fieldset disabled={pending} className="contents">
        {children}
      </fieldset>
      {status}
    </form>
  );
}
