"use client";

import { useActionState, useEffect, useRef, type ReactNode } from "react";
import type { AdminState } from "@/app/admin/actions";

/** A form bound to an admin server action, showing its error message. */
export function ActionForm({
  action,
  label,
  className,
  resetOnDone = false,
  children,
}: {
  action: (previous: AdminState, form: FormData) => Promise<AdminState>;
  label: string;
  className?: string;
  resetOnDone?: boolean;
  children: ReactNode;
}) {
  const [state, formAction] = useActionState(action, {});
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (resetOnDone && state.done) formRef.current?.reset();
  }, [resetOnDone, state.done]);

  return (
    <form
      ref={formRef}
      action={formAction}
      aria-label={label}
      className={className}
    >
      {children}
      {state.error ? (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
