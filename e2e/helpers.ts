import { readFileSync } from "node:fs";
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

const PRODUCTION_HOST = "nexfolio-plum.vercel.app";
const PRODUCTION_SUPABASE_REF = "ywqhcwgwsywkgyxizyld";

function readEnvFileValue(file: string, key: string) {
  try {
    const line = readFileSync(file, "utf8")
      .split("\n")
      .find((row) => row.startsWith(`${key}=`));
    return line?.slice(key.length + 1).trim().replace(/^['"]|['"]$/g, "") ?? "";
  } catch {
    return "";
  }
}

function resolvedSupabaseUrl() {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    readEnvFileValue(".env.local", "NEXT_PUBLIC_SUPABASE_URL") ||
    readEnvFileValue(".env", "NEXT_PUBLIC_SUPABASE_URL")
  );
}

export function envGatedTargetUsesProductionData() {
  const base = process.env.PLAYWRIGHT_BASE_URL ?? "";
  // Current Vercel previews for this project share the production Supabase database.
  if (base.includes(PRODUCTION_HOST) || /nexfolio.*\.vercel\.app/i.test(base)) {
    return true;
  }
  return resolvedSupabaseUrl().includes(PRODUCTION_SUPABASE_REF);
}

export async function deleteCreatedAccount(page: Page, email: string, password: string) {
  await page.goto("/dashboard/settings");
  if (!page.url().includes("/dashboard/settings")) {
    await page.goto("/login");
    await page.getByLabel("Email address").fill(email);
    await page.getByLabel("Password").fill(password);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/dashboard\/?$/, { timeout: 20_000 });
    await page.goto("/dashboard/settings");
  }

  await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();
  await page.getByLabel("Type DELETE to confirm").fill("DELETE");
  await page.getByRole("button", { name: "Delete account" }).click();
  await expect(page).toHaveURL(/\/login/, { timeout: 20_000 });
  await expect(page.getByText("Your account and stored career data were deleted")).toBeVisible();
}
