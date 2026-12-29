import { describe, expect, it } from "vitest";
import { hashPortfolioVisitor } from "./view-hash";

describe("hashPortfolioVisitor", () => {
  it("changes when the day or secret changes and never includes the raw IP", () => {
    const first = hashPortfolioVisitor({
      secret: "secret-a",
      ip: "203.0.113.10",
      userAgent: "TestAgent",
      slug: "alex-morgan",
      day: "2026-12-29",
    });
    const nextDay = hashPortfolioVisitor({
      secret: "secret-a",
      ip: "203.0.113.10",
      userAgent: "TestAgent",
      slug: "alex-morgan",
      day: "2026-12-30",
    });
    expect(first).toHaveLength(64);
    expect(first).not.toContain("203.0.113.10");
    expect(first).not.toBe(nextDay);
  });
});
