import { test as base, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { detectConfiguredDeploy } from "./helpers";

type Fixtures = {
  configuredDeploy: boolean;
};

export const test = base.extend<Fixtures>({
  configuredDeploy: async ({ request }, use) => {
    await use(await detectConfiguredDeploy(request));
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
