import { test, expect, type CreatedAccount } from "./fixtures";
import { envGatedTargetUsesProductionData, uniqueEmail } from "./helpers";

const password = "NexfolioE2E!234";

async function signUpAndOpenDashboard(
  page: import("@playwright/test").Page,
  createdAccount: { current: CreatedAccount | null },
) {
  const email = process.env.E2E_USER_EMAIL ?? uniqueEmail("nexfolio.publish");
  const accountPassword = process.env.E2E_USER_PASSWORD ?? password;

  if (process.env.E2E_USER_EMAIL) {
    await page.goto("/login");
    await page.getByLabel("Email address").fill(email);
    await page.getByLabel("Password").fill(accountPassword);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/dashboard\/?$/);
    return email;
  }

  await page.goto("/signup");
  await page.getByLabel("First name").fill("Publish");
  await page.getByLabel("Last name").fill("Tester");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password").fill(accountPassword);
  await page.getByRole("button", { name: "Create free account" }).click();
  createdAccount.current = { email, password: accountPassword };
  const landed = await page.waitForURL(/\/dashboard\/?$/, { timeout: 15_000 }).then(() => true).catch(() => false);
  test.skip(!landed, "Signup requires email confirmation, so publish cannot continue without a confirmed test account.");
  return email;
}

async function saveAccountProfile(page: import("@playwright/test").Page) {
  await page.goto("/dashboard/profile");
  await expect(page.getByText("Checking your account profile…")).toHaveCount(0);
  await page.getByLabel("First name").fill("Publish");
  await page.getByLabel("Last name").fill("Tester");
  await page.getByLabel("Professional headline").fill("QA engineer");
  await page.getByLabel("Email address").fill("publish.tester@example.com");
  await page.getByLabel("Location").first().fill("Remote");
  const skillInput = page.getByPlaceholder("Add a skill and press Enter");
  await skillInput.fill("Playwright");
  await skillInput.press("Enter");
  await skillInput.fill("TypeScript");
  await skillInput.press("Enter");
  if (await page.getByRole("button", { name: "Add role" }).isVisible()) {
    if ((await page.getByLabel("Job title").count()) === 0) {
      await page.getByRole("button", { name: "Add role" }).click();
    }
    await page.getByLabel("Job title").first().fill("QA Engineer");
    await page.getByLabel("Company").first().fill("Nexfolio");
    await page.getByLabel("Start date").first().fill("01/2024");
    await page.getByLabel("End date").first().fill("02/2025");
  }
  await page.getByTestId("profile-save").click();
  await expect(page.getByText("Profile saved to your account.")).toBeVisible({ timeout: 20_000 });
}

test.describe("publish and unpublish @env", () => {
  test.beforeEach(({ configuredDeploy }) => {
    test.skip(!configuredDeploy, "Publishing needs a real Supabase project.");
    test.skip(
      envGatedTargetUsesProductionData(),
      "Env-gated publish must target a preview or local Supabase that is not the production database.",
    );
  });

  test("publishes a resume and portfolio, then unpublish returns 404 for signed-out visitors", async ({ page, browser, createdAccount }) => {
    test.setTimeout(120_000);
    const accountEmail = await signUpAndOpenDashboard(page, createdAccount);
    await saveAccountProfile(page);

    await page.goto("/dashboard/resumes");
    await expect(page.getByText("Loading your saved resumes…")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: /Your resumes/ })).toBeVisible();
    await page.getByTestId("resume-create").click();
    await page.getByRole("button", { name: /Professional/ }).first().click();
    await page.getByRole("button", { name: "Use this template" }).click();
    await expect(page.getByText("Resume saved to your account")).toBeVisible();

    await page.getByRole("button", { name: "Actions" }).first().click();
    await page.getByRole("menuitem", { name: "Publish" }).click();
    await expect(page.getByText("Resume published")).toBeVisible();
    await page.getByRole("button", { name: "Actions" }).first().click();
    const resumeLink = page.getByRole("menuitem", { name: "Open public link" });
    await expect(resumeLink).toBeVisible();
    const resumeHref = await resumeLink.getAttribute("href");
    expect(resumeHref).toMatch(/^\/r\//);

    await page.getByRole("menuitem", { name: "Export PDF" }).click();
    const printPage = await page.context().waitForEvent("page");
    await printPage.waitForLoadState();
    await expect(printPage.getByRole("button", { name: "Download PDF" })).toBeVisible();
    await printPage.close();

    await page.goto("/dashboard/website");
    await expect(page.getByText("Loading your portfolio…")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: /Choose your website style|My Website|A home for your work/ })).toBeVisible();
    if (await page.getByRole("button", { name: /Create website/ }).isVisible()) {
      await page.getByRole("button", { name: /Create website/ }).click();
    }
    // Click Publish as soon as the editor can accept it. The public page must
    // show the saved account profile, never the demo fixture or the account email.
    const publishButton = page.getByRole("button", { name: "Publish website" });
    await expect(publishButton).toBeEnabled({ timeout: 20_000 });
    await publishButton.click();
    await expect(page.getByText("portfolio is published")).toBeVisible();
    const publicSite = page.getByRole("link", { name: "Open public website" });
    await expect(publicSite).toBeVisible();
    const portfolioHref = await publicSite.getAttribute("href");
    expect(portfolioHref).toMatch(/^\/p\//);

    const visitor = await browser.newContext();
    const visitorPage = await visitor.newPage();
    const resumeResponse = await visitorPage.goto(resumeHref!);
    expect(resumeResponse?.ok()).toBeTruthy();
    await expect(visitorPage.getByRole("heading", { level: 1 })).toBeVisible();

    const portfolioResponse = await visitorPage.goto(portfolioHref!);
    expect(portfolioResponse?.ok()).toBeTruthy();
    await expect(visitorPage.getByRole("heading", { level: 1, name: "Publish Tester" })).toBeVisible();
    await expect(visitorPage.getByText("Alex Morgan")).toHaveCount(0);
    await expect(visitorPage.getByText("Campus Connect")).toHaveCount(0);
    await expect(visitorPage.getByText("Study Planner")).toHaveCount(0);
    await expect(visitorPage.getByText("Lab Queue")).toHaveCount(0);
    await expect(visitorPage.getByText("publish.tester@example.com")).toHaveCount(0);
    if (accountEmail) await expect(visitorPage.getByText(accountEmail)).toHaveCount(0);
    await visitor.close();

    await page.goto("/dashboard/resumes");
    await expect(page.getByText("Loading your saved resumes…")).toHaveCount(0);
    await page.getByRole("button", { name: "Actions" }).first().click();
    await page.getByRole("menuitem", { name: "Unpublish" }).click();
    await expect(page.getByText("Resume unpublished")).toBeVisible();

    await page.goto("/dashboard/website");
    await expect(page.getByText("Loading your portfolio…")).toHaveCount(0);
    await expect(page.getByText("Loading your saved portfolio…")).toHaveCount(0);
    if (await page.getByRole("button", { name: /Edit Website/ }).isVisible()) {
      await page.getByRole("button", { name: /Edit Website/ }).click();
    }
    await page.getByRole("button", { name: "Unpublish website" }).click();
    await expect(page.getByText("portfolio is now private")).toBeVisible();

    const signedOut = await browser.newContext();
    const signedOutPage = await signedOut.newPage();
    const unpublishedResume = await signedOutPage.goto(resumeHref!);
    expect(unpublishedResume?.status()).toBe(404);
    await expect(signedOutPage.getByRole("heading", { name: "This page is not here." })).toBeVisible();
    const unpublishedPortfolio = await signedOutPage.goto(portfolioHref!);
    expect(unpublishedPortfolio?.status()).toBe(404);
    await expect(signedOutPage.getByRole("heading", { name: "This page is not here." })).toBeVisible();

    const sitemap = await signedOutPage.request.get("/sitemap.xml");
    const xml = await sitemap.text();
    expect(xml).not.toContain(resumeHref!);
    expect(xml).not.toContain(portfolioHref!);
    await signedOut.close();
  });
});
