import type {
  ChecklistItem,
  RoleMode,
  Task,
  TaskRepository,
} from "@/domain/ports";
import type { Workflow } from "@/domain/workflow";
import type { Prisma, PrismaClient } from "@/infra/prisma/generated/client";

const taskInclude = {
  versions: {
    orderBy: { index: "asc" },
    include: { feedback: { orderBy: { position: "asc" } } },
  },
  comments: { orderBy: { position: "asc" } },
} satisfies Prisma.TaskInclude;

type TaskRow = Prisma.TaskGetPayload<{ include: typeof taskInclude }>;

function json(value: unknown): Prisma.InputJsonValue {
  return value as Prisma.InputJsonValue;
}

function toTask(row: TaskRow): Task {
  return {
    id: row.id,
    teamId: row.teamId,
    ownerId: row.ownerId,
    title: row.title,
    checklist: row.checklist as unknown as ChecklistItem[],
    roleMode: row.roleMode as unknown as RoleMode,
    workflow: row.workflow as unknown as Workflow,
    versions: row.versions.map((version) => ({
      index: version.index,
      content: version.content,
      writer: version.writer,
      reviewer: version.reviewer,
      verdicts: version.reviewed
        ? version.feedback.map(({ itemId, pass, reason }) => ({
            itemId,
            pass,
            reason,
          }))
        : null,
      createdAt: version.createdAt.toISOString(),
    })),
    comments: row.comments.map((comment) => ({
      id: comment.id,
      versionIndex: comment.versionIndex,
      authorId: comment.authorId,
      body: comment.body,
      suggestedItem: comment.suggestedItem,
      createdAt: comment.createdAt.toISOString(),
    })),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

/**
 * TaskRepository on PostgreSQL (#44). Saving replaces the task with the same
 * id, including all its versions, feedback and comments, in one transaction.
 * If the team or owner has no row yet, a placeholder row (name = id) is
 * created; sign-in (#34) and the admin area fill in the real ones.
 */
export class PrismaTaskRepository implements TaskRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async save(task: Task): Promise<Task> {
    await this.prisma.$transaction(async (tx) => {
      await tx.team.upsert({
        where: { id: task.teamId },
        create: { id: task.teamId, name: task.teamId },
        update: {},
      });
      await tx.user.upsert({
        where: { id: task.ownerId },
        create: { id: task.ownerId },
        update: {},
      });
      const data = {
        teamId: task.teamId,
        ownerId: task.ownerId,
        title: task.title,
        checklist: json(task.checklist),
        roleMode: json(task.roleMode),
        workflow: json(task.workflow),
        state: task.workflow.state,
        createdAt: new Date(task.createdAt),
        updatedAt: new Date(task.updatedAt),
      };
      await tx.task.upsert({
        where: { id: task.id },
        create: { id: task.id, ...data },
        update: data,
      });
      await tx.version.deleteMany({ where: { taskId: task.id } });
      await tx.comment.deleteMany({ where: { taskId: task.id } });
      for (const version of task.versions) {
        await tx.version.create({
          data: {
            taskId: task.id,
            index: version.index,
            content: version.content,
            writer: version.writer,
            reviewer: version.reviewer,
            reviewed: version.verdicts !== null,
            createdAt: new Date(version.createdAt),
            feedback: {
              create: (version.verdicts ?? []).map((verdict, position) => ({
                position,
                itemId: verdict.itemId,
                pass: verdict.pass,
                reason: verdict.reason,
              })),
            },
          },
        });
      }
      await tx.comment.createMany({
        data: task.comments.map((comment, position) => ({
          taskId: task.id,
          id: comment.id,
          position,
          versionIndex: comment.versionIndex,
          authorId: comment.authorId,
          body: comment.body,
          suggestedItem: comment.suggestedItem,
          createdAt: new Date(comment.createdAt),
        })),
      });
    });
    const stored = await this.get(task.id);
    if (!stored) throw new Error(`Task ${task.id} was not stored`);
    return stored;
  }

  async get(id: string): Promise<Task | null> {
    const row = await this.prisma.task.findUnique({
      where: { id },
      include: taskInclude,
    });
    return row ? toTask(row) : null;
  }

  async listByTeam(teamId: string): Promise<readonly Task[]> {
    const rows = await this.prisma.task.findMany({
      where: { teamId },
      orderBy: { createdAt: "desc" },
      include: taskInclude,
    });
    return rows.map(toTask);
  }
}
