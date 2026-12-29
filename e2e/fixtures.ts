import { test as base, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { deleteCreatedAccount, detectConfiguredDeploy } from "./helpers";

export type CreatedAccount = {
  email: string;
  password: string;
};

type Fixtures = {
  configuredDeploy: boolean;
  createdAccount: { current: CreatedAccount | null };
};

export const test = base.extend<Fixtures>({
  configuredDeploy: async ({ request }, use) => {
    await use(await detectConfiguredDeploy(request));
  },
  createdAccount: async ({ page }, use) => {
    const slot: { current: CreatedAccount | null } = { current: null };
    await use(slot);
    if (!slot.current) return;
    await deleteCreatedAccount(page, slot.current.email, slot.current.password);
  },
});

export { expect };

export async function collectAxeViolations(page: import("@playwright/test").Page) {
  const results = await new AxeBuilder({ page }).analyze();
  return results.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact ?? "unknown",
    help: violation.help,
    nodes: violation.nodes.length,
    targets: violation.nodes.slice(0, 5).map((node) => node.target.join(" ")),
  }));
}

export function seriousOrCritical(
  violations: Awaited<ReturnType<typeof collectAxeViolations>>,
) {
  return violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical");
}
