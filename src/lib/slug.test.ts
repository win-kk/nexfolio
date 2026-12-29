import { describe, expect, it } from "vitest";
import { validateVanitySlug } from "./slug";

describe("validateVanitySlug", () => {
  it("accepts a simple vanity slug", () => {
    expect(validateVanitySlug("Alex-Morgan")).toEqual({ ok: true, slug: "alex-morgan" });
  });

  it("rejects empty, short, and long values", () => {
    expect(validateVanitySlug("  ").ok).toBe(false);
    expect(validateVanitySlug("ab").ok).toBe(false);
    expect(validateVanitySlug("a".repeat(49)).ok).toBe(false);
  });

  it("rejects reserved words and invalid characters", () => {
    expect(validateVanitySlug("dashboard")).toEqual({ ok: false, error: "That slug is reserved." });
    expect(validateVanitySlug("hello_world").ok).toBe(false);
    expect(validateVanitySlug("-leading").ok).toBe(false);
    expect(validateVanitySlug("double--hyphen").ok).toBe(false);
  });
});
