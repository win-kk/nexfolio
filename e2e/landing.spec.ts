import { test, expect } from "./fixtures";

test.describe("landing", () => {
  test("renders the front door and primary sections", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /Your career/i })).toBeVisible();
    await expect(page.getByText("Your next.", { exact: true })).toBeVisible();
    await expect(page.locator("#product")).toBeVisible();
    await expect(page.locator("#how-it-works")).toBeVisible();
    await expect(page.locator("#demo")).toBeVisible();
    await expect(page.getByRole("link", { name: "Create account" }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Sign in" }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Try the demo" }).first()).toBeVisible();
  });

  test("hero CTAs route to signup, login, and the demo workspace", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Create account" }).first().click();
    await expect(page).toHaveURL(/\/signup/);
    await expect(page.getByRole("heading", { name: "Create your account" })).toBeVisible();

    await page.goto("/");
    await page.getByRole("link", { name: "Sign in" }).first().click();
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();

    await page.goto("/");
    await page.getByRole("link", { name: "Try the demo" }).first().click();
    await expect(page).toHaveURL(/\/dashboard\/?$/);
    await expect(page.getByRole("heading", { name: /Start with your story|Your next chapter/ })).toBeVisible();
  });

  test("mobile menu exposes Product, How it works, Demo, and Sign in", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile", "Mobile navigation is covered at 375px.");
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const mobileNav = page.getByRole("navigation", { name: "Mobile" });
    await expect(mobileNav.getByRole("link", { name: "Product" })).toBeVisible();
    await expect(mobileNav.getByRole("link", { name: "How it works" })).toBeVisible();
    await expect(mobileNav.getByRole("link", { name: "Demo", exact: true })).toBeVisible();
    await expect(mobileNav.getByRole("link", { name: "Sign in" })).toBeVisible();

    await mobileNav.getByRole("link", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/login/);
  });

  test("stays usable without horizontal overflow on narrow phones", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile", "Narrow-phone checks run in the mobile project.");
    for (const width of [320, 360, 375, 390, 430]) {
      await page.setViewportSize({ width, height: 812 });
      await page.goto("/");
      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        document: document.documentElement.scrollWidth,
      }));
      expect(dimensions.document, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(dimensions.viewport);
      await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
      await page.getByRole("button", { name: "Open menu" }).click();
      await expect(page.getByRole("navigation", { name: "Mobile" })).toBeVisible();
      await page.getByRole("button", { name: "Close menu" }).click();
    }
  });

});
