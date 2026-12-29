import { test, expect } from "./fixtures";

test.describe("signed-out dashboard access", () => {
  test("without Supabase env, /dashboard opens the browser demo", async ({ page, configuredDeploy }) => {
    test.skip(configuredDeploy, "This assertion covers deploys with no Supabase credentials.");
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/dashboard\/?$/);
    await expect(page.getByText("Demo", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: /Start with your story/ })).toBeVisible();
  });

  test("with Supabase env, signed-out /dashboard redirects to login", async ({ page, configuredDeploy }) => {
    test.skip(!configuredDeploy, "Needs a deploy with Supabase credentials.");
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
  });

  test("with Supabase env, /demo sets the demo cookie and opens the workspace", async ({ page, configuredDeploy, context }) => {
    test.skip(!configuredDeploy, "Needs a deploy with Supabase credentials.");
    await page.goto("/demo");
    await expect(page).toHaveURL(/\/dashboard\/?$/);
    const cookies = await context.cookies();
    expect(cookies.some((cookie) => cookie.name === "nexfolio-demo" && cookie.value === "1")).toBeTruthy();
    await expect(page.getByText("Demo", { exact: true })).toBeVisible();
  });
});
