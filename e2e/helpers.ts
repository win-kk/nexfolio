import { expect, type APIRequestContext, type Page } from "@playwright/test";

export const DEMO_COOKIE = "nexfolio-demo";

export function supabaseEnvProvided() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export async function detectConfiguredDeploy(request: APIRequestContext) {
  const response = await request.get("/dashboard", { maxRedirects: 0 });
  const location = response.headers().location ?? "";
  if ([301, 302, 303, 307, 308].includes(response.status()) && location.includes("/login")) {
    return true;
  }

  // Next.js may stream the signed-out redirect instead of returning 307.
  const signup = await request.get("/signup");
  const html = await signup.text();
  return !html.includes("Supabase credentials have not been configured");
}

export async function openDemoWorkspace(page: Page) {
  await page.goto("/demo");
  await expect(page).toHaveURL(/\/dashboard\/?$/);
  await expect(page.getByText("Demo", { exact: true })).toBeVisible();
}

export async function saveDemoProfile(page: Page) {
  await page.goto("/dashboard/profile");
  await expect(page.getByRole("heading", { name: "Your story, all in one place." })).toBeVisible();
  await page.getByTestId("profile-save").click();
  await expect(page.getByText("Resumes and Website are now unlocked.")).toBeVisible();
}

export async function unlockDemoWorkspace(page: Page) {
  await openDemoWorkspace(page);
  await saveDemoProfile(page);
}

export function uniqueEmail(prefix = "nexfolio.e2e") {
  return `${prefix}.${Date.now()}.${Math.floor(Math.random() * 10000)}@example.com`;
}
