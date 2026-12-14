import type { Task, TaskRepository } from "@/domain/ports";

/** TaskRepository kept in a Map. Values are copied in and out, so callers can't mutate stored tasks. */
export class InMemoryTaskRepository implements TaskRepository {
  private readonly tasks = new Map<string, Task>();

  async save(task: Task): Promise<Task> {
    this.tasks.set(task.id, structuredClone(task));
    return structuredClone(task);
  }

  async get(id: string): Promise<Task | null> {
    const task = this.tasks.get(id);
    return task ? structuredClone(task) : null;
  }

  async listByTeam(teamId: string): Promise<readonly Task[]> {
    return [...this.tasks.values()]
      .filter((task) => task.teamId === teamId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((task) => structuredClone(task));
  }
}
