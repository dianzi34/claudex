import { describe, expect, it } from "vitest";
import { routeAccess } from "@/infra/auth/route-access";

describe("AC-20 signed-out requests are redirected or refused", () => {
  it.each(["/", "/tasks", "/admin", "/api/tasks", "/api/auth/signin"])(
    "AC-20 allows a signed-in request to %s",
    (path) => {
      expect(routeAccess(path, true)).toBe("allow");
    },
  );

  it.each(["/", "/api/auth/signin", "/api/auth/callback/github"])(
    "AC-20 allows a signed-out request to the public path %s",
    (path) => {
      expect(routeAccess(path, false)).toBe("allow");
    },
  );

  it.each([
    "/api/tasks",
    "/api/tasks/t1/rounds",
    "/api/team/members",
    "/api/authx",
  ])("AC-20 refuses a signed-out request to the API route %s", (path) => {
    expect(routeAccess(path, false)).toBe("unauthorized");
  });

  it.each(["/tasks", "/tasks/t1", "/admin", "/apix"])(
    "AC-20 redirects a signed-out request for the page %s",
    (path) => {
      expect(routeAccess(path, false)).toBe("redirect");
    },
  );
});
