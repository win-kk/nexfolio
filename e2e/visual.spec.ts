import { mkdirSync } from "node:fs";
import path from "node:path";
import { test, expect } from "./fixtures";
import { openDemoWorkspace, saveDemoProfile } from "./helpers";

const visualDir = path.join(process.cwd(), "test-results", "visual");

test.describe("visual smoke", () => {
  test.beforeAll(() => {
    mkdirSync(visualDir, { recursive: true });
  });

  test("captures landing, auth, and demo workspace screenshots", async ({ page }, testInfo) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /Your career/i })).toBeVisible();
    await page.screenshot({ path: path.join(visualDir, `landing-${testInfo.project.name}.png`), fullPage: true });

    await page.goto("/login");
    await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
    await page.screenshot({ path: path.join(visualDir, `login-${testInfo.project.name}.png`), fullPage: true });

    await openDemoWorkspace(page);
    await page.screenshot({ path: path.join(visualDir, `dashboard-${testInfo.project.name}.png`), fullPage: true });

    await saveDemoProfile(page);
    await page.goto("/dashboard/resumes");
    await expect(page.getByRole("heading", { name: /Your resumes/ })).toBeVisible();
    await page.screenshot({ path: path.join(visualDir, `resumes-${testInfo.project.name}.png`), fullPage: true });

    await page.goto("/dashboard/website");
    await expect(page.getByRole("heading", { name: /Choose your website style|My Website/ })).toBeVisible();
    await page.screenshot({ path: path.join(visualDir, `website-${testInfo.project.name}.png`), fullPage: true });
  });
});
