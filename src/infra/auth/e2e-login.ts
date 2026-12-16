/**
 * Gate for the test-only Credentials sign-in used by the Playwright E2E tests
 * (PRD AC-47). It reads only server env vars, so a request can't turn it on,
 * and it is always off on Vercel and in live mode.
 */
export function e2eLoginEnabled(
  env: Readonly<Record<string, string | undefined>>,
): boolean {
  return (
    env.E2E_TEST_LOGIN === "1" &&
    env.APP_MODE !== "live" &&
    env.VERCEL === undefined
  );
}
