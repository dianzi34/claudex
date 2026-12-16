import {
  readJson,
  requestDeps,
  toResponse,
} from "@/app/api/_lib/route-helpers";
import { listTasks, postTask } from "@/app/api/_lib/task-handlers";

/** GET /api/tasks (PRD AC-37). */
export async function GET(): Promise<Response> {
  return toResponse(await listTasks(await requestDeps()));
}

/** POST /api/tasks (PRD AC-38). */
export async function POST(request: Request): Promise<Response> {
  return toResponse(
    await postTask(await requestDeps(), await readJson(request)),
  );
}
