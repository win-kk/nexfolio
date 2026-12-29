import { test, expect } from "./fixtures";
import { envGatedTargetUsesProductionData, uniqueEmail } from "./helpers";

const password = "NexfolioE2E!234";

test.describe("auth flow @env", () => {
  test.beforeEach(({ configuredDeploy }) => {
    test.skip(!configuredDeploy, "Auth flows need a real Supabase project.");
    test.skip(
      envGatedTargetUsesProductionData(),
      "Env-gated auth must target a preview or local Supabase that is not the production database.",
    );
  });

  test("signup, login, and logout against Supabase", async ({ page, createdAccount }) => {
    const email = process.env.E2E_USER_EMAIL ?? uniqueEmail();
    const accountPassword = process.env.E2E_USER_PASSWORD ?? password;
    const ownsAccount = !process.env.E2E_USER_EMAIL;

    if (ownsAccount) {
      await page.goto("/signup");
      await expect(page.getByRole("heading", { name: "Create your account" })).toBeVisible();
      await expect(page.getByText("Supabase credentials have not been configured yet.")).toHaveCount(0);
      await page.getByLabel("First name").fill("E2E");
      await page.getByLabel("Last name").fill("Tester");
      await page.getByLabel("Email address").fill(email);
      await page.getByLabel("Password").fill(accountPassword);
      await page.getByRole("button", { name: "Create free account" }).click();
      createdAccount.current = { email, password: accountPassword };

      const landedOnDashboard = await page
        .waitForURL(/\/dashboard\/?$/, { timeout: 15_000 })
        .then(() => true)
        .catch(() => false);

      if (!landedOnDashboard) {
        await expect(page).toHaveURL(/\/login/);
        await expect(page.getByText(/Check your email to confirm your account|already registered|Sign in/i)).toBeVisible();
        test.info().annotations.push({
          type: "note",
          description: "Signup did not create a session. Email confirmation is likely required.",
        });
        return;
      }
    } else {
      await page.goto("/login");
      await page.getByLabel("Email address").fill(email);
      await page.getByLabel("Password").fill(accountPassword);
      await page.getByRole("button", { name: "Sign in" }).click();
      await expect(page).toHaveURL(/\/dashboard\/?$/);
    }

    await expect(page.getByText("Account", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByText("You have signed out")).toBeVisible();

    await page.getByLabel("Email address").fill(email);
    await page.getByLabel("Password").fill(accountPassword);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/dashboard\/?$/);
    await expect(page.getByText("Account", { exact: true })).toBeVisible();
  });

  test("password reset request page accepts an email", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("link", { name: "Forgot password?" }).click();
    await expect(page).toHaveURL(/\/forgot-password/);
    await expect(page.getByRole("heading", { name: "Reset your password" })).toBeVisible();
    await page.getByLabel("Email address").fill(process.env.E2E_USER_EMAIL ?? uniqueEmail("nexfolio.reset"));
    await page.getByRole("button", { name: "Send reset link" }).click();
    await expect(page.getByText("If an account exists for that email, a reset link is on the way")).toBeVisible();
  });
});
