import { test, expect } from "./fixtures";
import { openDemoWorkspace, saveDemoProfile } from "./helpers";

test.describe("demo workspace", () => {
  test("creates a profile, unlocks resumes, creates a resume, and opens preview", async ({ page }) => {
    await openDemoWorkspace(page);
    await expect(page.getByText("Complete profile to unlock").first()).toBeVisible();

    await saveDemoProfile(page);
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: /Your next chapter starts here/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Your resumes/ })).toBeVisible();

    await page.goto("/dashboard/resumes");
    await expect(page.getByRole("heading", { name: /Your resumes/ })).toBeVisible();
    await page.getByTestId("resume-create").click();
    await expect(page.getByRole("heading", { name: "Choose a template first." })).toBeVisible();
    await page.getByRole("button", { name: /Professional/ }).first().click();
    await expect(page.getByRole("dialog", { name: /Professional preview/ })).toBeVisible();
    await page.getByRole("button", { name: "Use this template" }).click();
    await expect(page.getByText("Your demo resume has been created in this browser.")).toBeVisible();

    await page.getByRole("button", { name: "Preview", exact: true }).first().click();
    await expect(page.getByRole("dialog", { name: /Professional preview/ })).toBeVisible();
    await page.getByRole("dialog").getByRole("button", { name: "Close", exact: true }).filter({ hasText: "Close" }).click();
  });

  test("print route is unavailable in the unconfigured demo and gated when accounts exist", async ({ page, configuredDeploy }) => {
    await openDemoWorkspace(page);
    await saveDemoProfile(page);
    await page.goto("/dashboard/resumes/101/print");
    if (!configuredDeploy) {
      await expect(page.getByRole("heading", { name: "This page is not here." })).toBeVisible();
      return;
    }
    await expect(page).toHaveURL(/\/login/);
  });

  test("website builder preview renders after the profile unlock", async ({ page }) => {
    await openDemoWorkspace(page);
    await saveDemoProfile(page);
    await page.goto("/dashboard/website");
    await expect(page.getByRole("heading", { name: /Choose your website style/ })).toBeVisible();
    await page.getByRole("button", { name: /Create website/ }).click();
    await expect(page.getByRole("heading", { name: "A home for your work." })).toBeVisible();
    await page.getByTestId("website-preview-tab").click();
    await expect(page.getByText("VISITOR PREVIEW")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Alex Morgan" })).toBeVisible();
  });
});
