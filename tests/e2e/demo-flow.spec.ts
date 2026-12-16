import { expect, test, type Page } from "@playwright/test";

/** Signs in with the test-only Credentials provider (PRD AC-47). */
async function signIn(page: Page, username: string): Promise<void> {
  await page.goto("/api/auth/signin");
  await page.getByLabel("Username").fill(username);
  await page
    .getByRole("button", { name: "Sign in with E2E test login" })
    .click();
  await expect(page.getByText(`Signed in as ${username}`)).toBeVisible();
}

test("signs in, creates a task and opens it", async ({ page }) => {
  const title = `Release notes ${Date.now()}`;
  await signIn(page, "e2e-owner");

  await page.goto("/tasks");
  await page.locator('input[name="title"]').fill(title);
  await page
    .locator('textarea[name="description"]')
    .fill("Write the release notes for v1.2");
  await page
    .locator('textarea[name="checklist"]')
    .fill("Mentions every merged PR\nUnder 300 words");
  await page.getByRole("button", { name: "Create task" }).click();
  await expect(page.getByRole("status")).toHaveText("Task created.");

  const row = page.getByRole("listitem").filter({ hasText: title });
  await expect(row).toContainText("Pending");
  await row.getByRole("link", { name: title }).click();

  await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
  await expect(page.getByText("Mentions every merged PR")).toBeVisible();
  await expect(page.getByText("No versions yet.")).toBeVisible();
});

// The rest of the #38 flow needs runRound (#59) and the "Run next step"
// button on the task page (#36), which aren't merged yet.
test.fixme("runs two demo rounds and approves the task as the owner", () => {});
