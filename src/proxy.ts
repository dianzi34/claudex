import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { errorBody } from "@/contracts";
import { routeAccess } from "@/infra/auth/route-access";

/** Runs before every matched request; the rule itself is AC-20. */
export const proxy = auth((req) => {
  const { pathname, search } = req.nextUrl;
  const access = routeAccess(pathname, Boolean(req.auth));
  if (access === "unauthorized") {
    return NextResponse.json(errorBody("UNAUTHENTICATED", "Sign in first"), {
      status: 401,
    });
  }
  if (access === "redirect") {
    const signInUrl = new URL("/api/auth/signin", req.nextUrl.origin);
    signInUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
    return NextResponse.redirect(signInUrl);
  }
  return NextResponse.next();
});

export const config = {
  // Skip static files and image optimisation (Next.js proxy docs).
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
