import {
  readJson,
  requestDeps,
  toResponse,
} from "@/app/api/_lib/route-helpers";
import { postComment } from "@/app/api/_lib/task-handlers";

/** POST /api/tasks/:id/comments (PRD AC-43). */
export async function POST(
  request: Request,
  context: RouteContext<"/api/tasks/[id]/comments">,
): Promise<Response> {
  const { id } = await context.params;
  return toResponse(
    await postComment(await requestDeps(), id, await readJson(request)),
  );
}
