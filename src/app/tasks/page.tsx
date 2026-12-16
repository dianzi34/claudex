import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { authorize } from "@/domain/auth";
import { currentActor } from "@/infra/auth/current-actor";
import { getContainer } from "@/infra/container";
import { CreateTaskForm } from "@/app/tasks/create-task-form";
import { roleSummary, STATE_LABEL } from "@/app/tasks/labels";
import Link from "next/link";

async function TaskBoard() {
  await connection();
  const actor = await currentActor();
  if (!actor) redirect("/api/auth/signin?callbackUrl=%2Ftasks");

  const { tasks: taskRepo, teams } = getContainer();
  const [tasks, templates] = await Promise.all([
    taskRepo.listByTeam(actor.teamId),
    teams.listTemplates(actor.teamId),
  ]);
  const isAdmin = authorize(actor, "member:list", { teamId: actor.teamId });
  const canCreate = authorize(actor, "task:create", { teamId: actor.teamId });

  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm text-gray-600">
        Your role: <strong>{actor.role}</strong>
      </p>
      {isAdmin ? (
        <Link href="/admin" className="text-sm underline">
          Team admin
        </Link>
      ) : null}
      {canCreate ? (
        <CreateTaskForm
          templates={templates.map(({ id, name, items }) => ({
            id,
            name,
            items,
          }))}
        />
      ) : null}
      <section aria-labelledby="task-list" className="flex flex-col gap-2">
        <h2 id="task-list" className="text-lg font-semibold">
          Team tasks
        </h2>
        {tasks.length === 0 ? (
          <p>No tasks yet.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {tasks.map((task) => (
              <li
                key={task.id}
                className="flex items-center justify-between rounded border border-gray-200 p-3"
              >
                <div>
                  <Link
                    href={`/tasks/${task.id}`}
                    className="font-medium underline"
                  >
                    {task.title}
                  </Link>
                  <p className="text-sm text-gray-600">
                    {task.checklist.length} checklist items · round limit{" "}
                    {task.workflow.maxRevisions} · {roleSummary(task)}
                  </p>
                </div>
                <span className="rounded bg-gray-100 px-2 py-1 text-sm">
                  {STATE_LABEL[task.workflow.state]}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function TasksPage() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 p-8">
      <h1 className="text-2xl font-semibold">Tasks</h1>
      <Suspense fallback={<p>Loading tasks…</p>}>
        <TaskBoard />
      </Suspense>
    </main>
  );
}
