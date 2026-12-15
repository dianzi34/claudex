/** What the proxy does with a request (PRD AC-20). */
export type RouteAccess = "allow" | "redirect" | "unauthorized";

function isUnder(path: string, prefix: string): boolean {
  return path === prefix || path.startsWith(`${prefix}/`);
}

/** Pure rule used by `src/proxy.ts`; the session check happens there. */
export function routeAccess(pathname: string, signedIn: boolean): RouteAccess {
  if (signedIn) return "allow";
  if (pathname === "/" || isUnder(pathname, "/api/auth")) return "allow";
  if (isUnder(pathname, "/api")) return "unauthorized";
  return "redirect";
}
