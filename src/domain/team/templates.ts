import { authorize, ForbiddenError } from "@/domain/auth";
import type { Actor, ChecklistTemplate } from "@/domain/ports";

/** A shared checklist template (PRD AC-40); the caller saves it. */
export function buildTemplate(
  actor: Actor,
  input: { readonly name: string; readonly items: readonly string[] },
  id: string,
): ChecklistTemplate {
  if (!authorize(actor, "template:save", { teamId: actor.teamId })) {
    throw new ForbiddenError("template:save");
  }
  return Object.freeze({
    id,
    teamId: actor.teamId,
    name: input.name.trim(),
    items: Object.freeze(
      input.items.map((item) => item.trim()).filter((item) => item !== ""),
    ),
  });
}
