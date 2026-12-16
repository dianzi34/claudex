import {
  readJson,
  requestDeps,
  toResponse,
} from "@/app/api/_lib/route-helpers";
import { postDecision } from "@/app/api/_lib/task-handlers";

/** POST /api/tasks/:id/decision (PRD AC-42). */
export async function POST(
  request: Request,
  context: RouteContext<"/api/tasks/[id]/decision">,
): Promise<Response> {
  const { id } = await context.params;
  return toResponse(
    await postDecision(await requestDeps(), id, await readJson(request)),
  );
}
