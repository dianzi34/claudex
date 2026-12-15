import type {
  AgentProviders,
  ItemVerdict,
  Task,
  Version,
} from "@/domain/ports";
import { AgentError } from "@/domain/ports";
import { assertNotSelfReview, assignRoles } from "@/domain/roles";
import {
  InvalidTransitionError,
  ValidationError,
  transition,
} from "@/domain/workflow";

export interface RunRoundDeps {
  readonly agents: AgentProviders;
  /** Current time as ISO 8601. */
  readonly now: () => string;
}

export interface RunRoundResult {
  readonly task: Task;
  /** The provider failure of this step, or null if the agent answered. */
  readonly agentError: AgentError | null;
}

/**
 * Runs one agent step for a task (#45): one write or one review, then the
 * matching workflow event. The caller saves the returned task. The only I/O
 * is through the providers passed in `deps`.
 */
export async function runRound(
  task: Task,
  deps: RunRoundDeps,
): Promise<RunRoundResult> {
  const state = task.workflow.state;
  if (state === "pending" || state === "generating" || state === "revising") {
    return writeStep(task, deps);
  }
  if (state === "in_review") {
    return reviewStep(task, deps);
  }
  throw new InvalidTransitionError(state, "SUBMIT_RESULT");
}

async function writeStep(
  task: Task,
  deps: RunRoundDeps,
): Promise<RunRoundResult> {
  const workflow =
    task.workflow.state === "pending"
      ? transition(task.workflow, { type: "START_GENERATION" })
      : task.workflow;
  const round = workflow.revisionRound;
  const { writer } = assignRoles(task.roleMode, round);
  const last = task.versions.at(-1);

  let content: string;
  try {
    ({ content } = await deps.agents[writer].write({
      description: workflow.description,
      checklist: task.checklist,
      round,
      previous:
        round > 0 && last
          ? { content: last.content, verdicts: last.verdicts ?? [] }
          : null,
    }));
  } catch (error) {
    if (!(error instanceof AgentError)) throw error;
    const message =
      error.message.trim() === "" ? `${writer} failed` : error.message;
    return {
      task: {
        ...task,
        workflow: transition(workflow, { type: "WORKER_FAIL", error: message }),
        updatedAt: deps.now(),
      },
      agentError: error,
    };
  }

  const version: Version = {
    index: round,
    content,
    writer,
    reviewer: null,
    verdicts: null,
    createdAt: deps.now(),
  };
  return {
    task: {
      ...task,
      workflow: transition(workflow, {
        type: "SUBMIT_RESULT",
        result: content,
      }),
      versions: [...task.versions, version],
      updatedAt: deps.now(),
    },
    agentError: null,
  };
}

async function reviewStep(
  task: Task,
  deps: RunRoundDeps,
): Promise<RunRoundResult> {
  const round = task.workflow.revisionRound;
  const { reviewer } = assignRoles(task.roleMode, round);
  const latest = task.versions.at(-1);
  if (!latest) {
    throw new ValidationError("versions", "There is no version to review");
  }
  assertNotSelfReview(latest, reviewer);

  let verdicts: readonly ItemVerdict[];
  try {
    ({ verdicts } = await deps.agents[reviewer].review({
      description: task.workflow.description,
      checklist: task.checklist,
      round,
      content: latest.content,
    }));
  } catch (error) {
    if (!(error instanceof AgentError)) throw error;
    return { task, agentError: error };
  }
  const matches =
    verdicts.length === task.checklist.length &&
    verdicts.every((verdict, i) => verdict.itemId === task.checklist[i]?.id);
  if (!matches) {
    return {
      task,
      agentError: new AgentError(
        reviewer,
        `${reviewer} returned verdicts that do not match the checklist`,
      ),
    };
  }

  const failed = verdicts.filter((verdict) => !verdict.pass);
  const workflow =
    failed.length === 0
      ? transition(task.workflow, { type: "REVIEW_APPROVE" })
      : transition(task.workflow, {
          type: "REVIEW_REJECT",
          feedback: failed.map((v) => `${v.itemId}: ${v.reason}`).join("\n"),
        });
  const reviewed: Version = { ...latest, reviewer, verdicts: [...verdicts] };
  return {
    task: {
      ...task,
      workflow,
      versions: [...task.versions.slice(0, -1), reviewed],
      updatedAt: deps.now(),
    },
    agentError: null,
  };
}
