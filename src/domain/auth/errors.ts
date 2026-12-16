import type { Action } from "@/domain/auth/authorize";

/** `authorize` refused the action; the app layer answers 403 FORBIDDEN. */
export class ForbiddenError extends Error {
  readonly action: Action;

  constructor(action: Action) {
    super(`Not allowed: ${action}`);
    this.name = "ForbiddenError";
    this.action = action;
  }
}
