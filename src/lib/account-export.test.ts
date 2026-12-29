import { describe, expect, it } from "vitest";
import { ACCOUNT_EXPORT_VERSION, buildAccountExport, isAccountExport } from "./account-export";

describe("account export shape", () => {
  it("builds a versioned JSON document with career collections", () => {
    const exported = buildAccountExport({
      exportedAt: "2026-12-29T00:00:00.000Z",
      account: { id: "user-1", email: "alex@example.com" },
      profile: { first_name: "Alex" },
      experiences: [{ role: "Intern" }],
      educations: [],
      projects: [{ title: "Campus Connect", image_path: "user-1/projects/a.webp" }],
      skills: [],
      resumes: [{ name: "General" }],
      website: { slug: "alex-morgan" },
      mediaAssets: [{ bucket_path: "user-1/avatar/a.jpg" }],
      portfolioViews: { view_count: 4 },
    });

    expect(exported.version).toBe(ACCOUNT_EXPORT_VERSION);
    expect(isAccountExport(exported)).toBe(true);
    expect(exported.projects[0]?.image_path).toBe("user-1/projects/a.webp");
    expect(exported.portfolioViews?.view_count).toBe(4);
  });

  it("rejects incomplete payloads", () => {
    expect(isAccountExport({ version: 1 })).toBe(false);
  });
});
