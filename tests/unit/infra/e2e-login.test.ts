import { describe, expect, it } from "vitest";
import { e2eLoginEnabled } from "@/infra/auth/e2e-login";

describe("AC-47 the test-only sign-in is on only for local demo E2E runs", () => {
  it.each([
    [{ E2E_TEST_LOGIN: "1" }],
    [{ E2E_TEST_LOGIN: "1", APP_MODE: "demo" }],
  ])("AC-47 is on for %j", (env) => {
    expect(e2eLoginEnabled(env)).toBe(true);
  });

  it.each([
    [{}],
    [{ E2E_TEST_LOGIN: "0" }],
    [{ E2E_TEST_LOGIN: "true" }],
    [{ E2E_TEST_LOGIN: "" }],
    [{ E2E_TEST_LOGIN: "1", APP_MODE: "live" }],
    [{ E2E_TEST_LOGIN: "1", VERCEL: "1" }],
    [{ E2E_TEST_LOGIN: "1", VERCEL: "" }],
    [{ E2E_TEST_LOGIN: "1", APP_MODE: "demo", VERCEL: "1" }],
  ])("AC-47 is off for %j", (env) => {
    expect(e2eLoginEnabled(env)).toBe(false);
  });
});
