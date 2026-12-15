import { createTaskRequest, type CreateTaskRequest } from "@/contracts";

export type CreateTaskField =
  "title" | "description" | "checklist" | "maxRevisions" | "roleMode";

export type ParseResult =
  | { readonly ok: true; readonly data: CreateTaskRequest }
  | {
      readonly ok: false;
      readonly errors: Partial<Record<CreateTaskField, string>>;
    };

const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
};

/** Reads the create-task form and validates it with the shared zod schema. */
export function parseCreateTaskForm(form: FormData): ParseResult {
  const mode = text(form, "mode");
  const roleMode =
    mode === "fixed"
      ? {
          kind: "fixed",
          writer: text(form, "writer"),
          reviewer: text(form, "reviewer"),
        }
      : { kind: "alternate", first: text(form, "first") };

  const result = createTaskRequest.safeParse({
    title: text(form, "title"),
    description: text(form, "description"),
    checklist: text(form, "checklist")
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0),
    maxRevisions: Number(text(form, "maxRevisions") || "3"),
    roleMode,
  });
  if (result.success) return { ok: true, data: result.data };

  const errors: Partial<Record<CreateTaskField, string>> = {};
  for (const issue of result.error.issues) {
    const field = String(issue.path[0]) as CreateTaskField;
    errors[field] ??= messageFor(field, issue.message);
  }
  return { ok: false, errors };
}

function messageFor(field: CreateTaskField, fallback: string): string {
  switch (field) {
    case "checklist":
      return "Add 1 to 20 checklist items, one per line (max 300 characters each).";
    case "maxRevisions":
      return "Round limit must be a whole number from 1 to 10.";
    case "roleMode":
      return fallback.includes("different")
        ? "The writer and the reviewer must be different agents."
        : "Choose the agent roles.";
    default:
      return fallback;
  }
}
