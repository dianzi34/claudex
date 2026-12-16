import { auth } from "@/auth";
import type { Actor } from "@/domain/ports";
import { resolveActor } from "@/infra/auth/resolve-actor";
import { getContainer } from "@/infra/container";

/** The signed-in actor for this request, or null when signed out. */
export async function currentActor(): Promise<Actor | null> {
  const session = await auth();
  const user = session?.user;
  if (!user?.id) return null;
  return resolveActor(getContainer().teams, {
    id: user.id,
    name: user.name ?? user.email ?? user.id,
  });
}
