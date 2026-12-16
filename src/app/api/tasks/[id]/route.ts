import { requestDeps, toResponse } from "@/app/api/_lib/route-helpers";
import { getTask } from "@/app/api/_lib/task-handlers";

/** GET /api/tasks/:id (PRD AC-37). */
export async function GET(
  _request: Request,
  context: RouteContext<"/api/tasks/[id]">,
): Promise<Response> {
  const { id } = await context.params;
  return toResponse(await getTask(await requestDeps(), id));
}
