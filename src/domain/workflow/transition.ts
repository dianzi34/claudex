import {
  InvalidTransitionError,
  ValidationError,
} from "@/domain/workflow/errors";
import type {
  Workflow,
  WorkflowEvent,
  WorkflowEventType,
  WorkflowState,
} from "@/domain/workflow/types";

/** The event variant whose `type` is `T`, e.g. `{ type: "SUBMIT_RESULT"; result }`. */
type EventOf<T extends WorkflowEventType> = Extract<WorkflowEvent, { type: T }>;

/** A handler receives only the event variant it is registered for. */
type Handler<T extends WorkflowEventType> = (
  workflow: Workflow,
  event: EventOf<T>,
) => Workflow;

/** The events a state accepts, each keyed by its own event type. */
type StateHandlers = { readonly [T in WorkflowEventType]?: Handler<T> };

/** Throws ValidationError when `text` is blank (plan §1); text is never trimmed. */
function requireNonBlank(field: string, text: string): void {
  if (text.trim() === "") {
    throw new ValidationError(field, `${field} must not be blank`);
  }
}

/** First result (from generating) and revised result (from revising) alike. */
const submitResult: Handler<"SUBMIT_RESULT"> = (workflow, event) => ({
  ...workflow,
  state: "in_review",
  latestResult: event.result,
});

/** The Worker failed (generating or revising): stay put so it can retry (AC-14). */
const workerFail: Handler<"WORKER_FAIL"> = (workflow, event) => {
  requireNonBlank("error", event.error);
  return {
    ...workflow,
    workerFailures: workflow.workerFailures + 1,
    lastWorkerError: event.error,
  };
};

const TRANSITIONS: Record<WorkflowState, StateHandlers> = {
  pending: {
    START_GENERATION: (workflow) => ({ ...workflow, state: "generating" }),
  },
  generating: {
    SUBMIT_RESULT: submitResult,
    WORKER_FAIL: workerFail,
  },
  in_review: {
    REVIEW_APPROVE: (workflow) => ({ ...workflow, state: "awaiting_human" }),
    REVIEW_REJECT: (workflow, event) => {
      requireNonBlank("feedback", event.feedback);
      const reviewFeedback = Object.freeze([
        ...workflow.reviewFeedback,
        event.feedback,
      ]);
      if (workflow.revisionRound < workflow.maxRevisions) {
        return {
          ...workflow,
          state: "revising",
          revisionRound: workflow.revisionRound + 1,
          reviewFeedback,
        };
      }
      // Rejection N+1: no more revisions, hand the task to the Owner.
      return {
        ...workflow,
        state: "awaiting_human",
        reachedCap: true,
        reviewFeedback,
      };
    },
  },
  revising: {
    SUBMIT_RESULT: submitResult,
    WORKER_FAIL: workerFail,
  },
  awaiting_human: {
    OWNER_APPROVE: (workflow) => ({ ...workflow, state: "completed" }),
    OWNER_REJECT: (workflow, event) => {
      requireNonBlank("reason", event.reason);
      return {
        ...workflow,
        state: "rejected",
        rejectionReason: event.reason,
      };
    },
  },
  completed: {},
  rejected: {},
};

/**
 * Generic over the event type so TypeScript ties the looked-up handler to the
 * same event variant it is called with (no cast needed).
 */
function apply<T extends WorkflowEventType>(
  workflow: Workflow,
  event: EventOf<T>,
): Workflow {
  const handler: Handler<T> | undefined =
    TRANSITIONS[workflow.state][event.type];
  if (!handler) {
    throw new InvalidTransitionError(workflow.state, event.type);
  }
  const next = handler(workflow, event);
  const record = Object.freeze({
    from: workflow.state,
    to: next.state,
    eventType: event.type,
  });
  return Object.freeze({
    ...next,
    history: Object.freeze([...workflow.history, record]),
  });
}

export function transition(workflow: Workflow, event: WorkflowEvent): Workflow {
  return apply(workflow, event);
}

/** A state is terminal when the transition table gives it no events. */
export function isTerminal(state: WorkflowState): boolean {
  return Object.keys(TRANSITIONS[state]).length === 0;
}
