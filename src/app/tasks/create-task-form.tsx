"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import {
  createTaskAction,
  type CreateTaskFormState,
} from "@/app/tasks/actions";

const initialState: CreateTaskFormState = { errors: {} };
const field = "w-full rounded border border-gray-300 px-2 py-1";

function FieldError({ message }: { message?: string }) {
  return message ? (
    <p role="alert" className="text-sm text-red-700">
      {message}
    </p>
  ) : null;
}

function AgentSelect({ name, value }: { name: string; value: string }) {
  return (
    <select name={name} defaultValue={value} className={field}>
      <option value="claude">Claude</option>
      <option value="codex">Codex</option>
    </select>
  );
}

export interface TemplateOption {
  readonly id: string;
  readonly name: string;
  readonly items: readonly string[];
}

export function CreateTaskForm({
  templates = [],
}: {
  templates?: readonly TemplateOption[];
}) {
  const [state, action, pending] = useActionState(
    createTaskAction,
    initialState,
  );
  const [mode, setMode] = useState<"alternate" | "fixed">("alternate");
  const formRef = useRef<HTMLFormElement>(null);
  const checklistRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (state.createdId) formRef.current?.reset();
  }, [state.createdId]);

  return (
    <form
      ref={formRef}
      action={action}
      aria-label="Create task"
      className="flex flex-col gap-3 rounded border border-gray-200 p-4"
    >
      <h2 className="text-lg font-semibold">New task</h2>

      <label className="flex flex-col gap-1">
        Title
        <input name="title" className={field} />
      </label>
      <FieldError message={state.errors.title} />

      <label className="flex flex-col gap-1">
        Description
        <textarea name="description" rows={3} className={field} />
      </label>
      <FieldError message={state.errors.description} />

      {templates.length > 0 ? (
        <label className="flex flex-col gap-1">
          Start from a template
          <select
            defaultValue=""
            className={field}
            onChange={(event) => {
              const template = templates.find(
                (t) => t.id === event.target.value,
              );
              if (template && checklistRef.current) {
                checklistRef.current.value = template.items.join("\n");
              }
            }}
          >
            <option value="">No template</option>
            {templates.map((template) => (
              <option key={template.id} value={template.id}>
                {template.name}
              </option>
            ))}
          </select>
        </label>
      ) : null}

      <label className="flex flex-col gap-1">
        Checklist (one item per line)
        <textarea
          ref={checklistRef}
          name="checklist"
          rows={4}
          className={field}
        />
      </label>
      <FieldError message={state.errors.checklist} />

      <label className="flex flex-col gap-1">
        Round limit
        <input
          name="maxRevisions"
          type="number"
          min={1}
          max={10}
          defaultValue={3}
          className={field}
        />
      </label>
      <FieldError message={state.errors.maxRevisions} />

      <fieldset className="flex flex-col gap-2">
        <legend>Agent roles</legend>
        <label className="flex items-center gap-2">
          <input
            type="radio"
            name="mode"
            value="alternate"
            checked={mode === "alternate"}
            onChange={() => setMode("alternate")}
          />
          Alternate writer and reviewer each round
        </label>
        <label className="flex items-center gap-2">
          <input
            type="radio"
            name="mode"
            value="fixed"
            checked={mode === "fixed"}
            onChange={() => setMode("fixed")}
          />
          Fixed writer and reviewer
        </label>
        {mode === "alternate" ? (
          <label className="flex flex-col gap-1">
            First writer
            <AgentSelect name="first" value="claude" />
          </label>
        ) : (
          <div className="flex gap-3">
            <label className="flex flex-1 flex-col gap-1">
              Writer
              <AgentSelect name="writer" value="claude" />
            </label>
            <label className="flex flex-1 flex-col gap-1">
              Reviewer
              <AgentSelect name="reviewer" value="codex" />
            </label>
          </div>
        )}
      </fieldset>
      <FieldError message={state.errors.roleMode} />
      <FieldError message={state.errors.form} />

      <button
        type="submit"
        disabled={pending}
        className="self-start rounded bg-black px-4 py-2 text-white disabled:opacity-50"
      >
        {pending ? "Creating…" : "Create task"}
      </button>
      {state.createdId ? (
        <p role="status" className="text-sm text-green-700">
          Task created.
        </p>
      ) : null}
    </form>
  );
}
