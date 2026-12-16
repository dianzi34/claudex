/**
 * Day-0 contract (#32): the types and interfaces the app layer, the infra
 * adapters and the fakes agree on. Domain code stays pure: this file only
 * declares shapes, it imports nothing outside `src/domain/`.
 */
import type { Workflow } from "@/domain/workflow";

/** The two AI agents. "codex" means the OpenAI API, "claude" the Anthropic API. */
export type AgentId = "claude" | "codex";

export type Role = "owner" | "collaborator" | "admin";

/** The signed-in person making a request, resolved by the app layer from the session. */
export interface Actor {
  readonly userId: string;
  readonly teamId: string;
  readonly role: Role;
}

/** How writer and reviewer are chosen each round (PLAN Section 10). */
export type RoleMode =
  | {
      readonly kind: "fixed";
      readonly writer: AgentId;
      readonly reviewer: AgentId;
    }
  | { readonly kind: "alternate"; readonly first: AgentId }; // first = the writer in round 0

export interface ChecklistItem {
  readonly id: string;
  readonly text: string;
}

/** The reviewer's verdict on one checklist item. */
export interface ItemVerdict {
  readonly itemId: string;
  readonly pass: boolean;
  readonly reason: string;
}

/** One result written by an agent, and its review once there is one. */
export interface Version {
  readonly index: number; // 0 = first version, 1 = first revision, … (matches revisionRound)
  readonly content: string;
  readonly writer: AgentId;
  readonly reviewer: AgentId | null; // null until reviewed
  readonly verdicts: readonly ItemVerdict[] | null; // null until reviewed
  readonly createdAt: string; // ISO 8601, set by the caller
}

export interface Comment {
  readonly id: string;
  readonly versionIndex: number;
  readonly authorId: string;
  readonly body: string;
  readonly suggestedItem: string | null; // a checklist item a collaborator proposes
  readonly createdAt: string;
}

export interface Task {
  readonly id: string;
  readonly teamId: string;
  readonly ownerId: string;
  readonly title: string;
  readonly checklist: readonly ChecklistItem[];
  readonly roleMode: RoleMode;
  readonly workflow: Workflow; // state machine value; description and round limit live here
  readonly versions: readonly Version[];
  readonly comments: readonly Comment[];
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface Member {
  readonly userId: string;
  readonly teamId: string;
  readonly name: string;
  readonly role: Role;
}

export interface ChecklistTemplate {
  readonly id: string;
  readonly teamId: string;
  readonly name: string;
  readonly items: readonly string[];
}

/** Persists tasks. Implemented in memory (fakes) and with Prisma; both pass the same contract tests. */
export interface TaskRepository {
  /** Inserts or replaces the task with the same id; returns the stored value. */
  save(task: Task): Promise<Task>;
  /** The task, or null if there is none with that id. */
  get(id: string): Promise<Task | null>;
  /** Tasks of one team, newest `createdAt` first. */
  listByTeam(teamId: string): Promise<readonly Task[]>;
}

/** Team members and shared checklist templates (Admin area). */
export interface TeamRepository {
  /** The member, or null if the user is not in that team. */
  getMember(teamId: string, userId: string): Promise<Member | null>;
  /** Members of one team, ordered by name. */
  listMembers(teamId: string): Promise<readonly Member[]>;
  /** Inserts or replaces the membership for (teamId, userId). */
  saveMember(member: Member): Promise<Member>;
  /** Templates of one team, ordered by name. */
  listTemplates(teamId: string): Promise<readonly ChecklistTemplate[]>;
  /** Inserts or replaces the template with the same id. */
  saveTemplate(template: ChecklistTemplate): Promise<ChecklistTemplate>;
  /** Removes the template; does nothing if it does not exist. */
  deleteTemplate(teamId: string, id: string): Promise<void>;
}

export interface WriteInput {
  readonly description: string;
  readonly checklist: readonly ChecklistItem[];
  readonly round: number; // index of the version being written
  readonly previous: {
    readonly content: string;
    readonly verdicts: readonly ItemVerdict[];
  } | null;
}

export interface ReviewInput {
  readonly description: string;
  readonly checklist: readonly ChecklistItem[];
  readonly round: number; // index of the version being reviewed
  readonly content: string; // the reviewer only reads the work; it cannot change it
}

/**
 * One AI agent behind a common interface. Either agent can write or review.
 * Implementations throw `AgentError` on provider failure or timeout.
 */
export interface AgentProvider {
  readonly agent: AgentId;
  write(input: WriteInput): Promise<{ readonly content: string }>;
  /** Returns exactly one verdict per checklist item, in checklist order. */
  review(
    input: ReviewInput,
  ): Promise<{ readonly verdicts: readonly ItemVerdict[] }>;
}

export type AgentProviders = Readonly<Record<AgentId, AgentProvider>>;

/**
 * Thrown by an AgentProvider when the provider fails. A writer failure is
 * recorded as WORKER_FAIL; a reviewer failure leaves the task unchanged (AC-30).
 */
export class AgentError extends Error {
  readonly agent: AgentId;

  constructor(agent: AgentId, message: string) {
    super(message);
    this.name = "AgentError";
    this.agent = agent;
  }
}
