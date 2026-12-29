import { describe, expect, it } from "vitest";
import { buildPublishedPortfolioSnapshot } from "./website-snapshot";

describe("buildPublishedPortfolioSnapshot", () => {
  it("uses database profile rows and omits email unless Contact is enabled", () => {
    const snapshot = buildPublishedPortfolioSnapshot({
      draft: {
        title: "Alex Morgan",
        headline: "Demo headline",
        about: "Demo about",
        enabled: ["About me", "Experience", "Skills", "Selected projects"],
        projects: [{ title: "Campus Connect", description: "Demo", link: "https://github.com" }],
        titleLinked: true,
        headlineLinked: true,
        aboutLinked: true,
      },
      profile: {
        first_name: "Publish",
        last_name: "Tester",
        headline: "QA engineer",
        summary: "Ships carefully.",
        skills: ["Playwright"],
        email: "owner@example.com",
        website_url: "https://example.com",
      },
      experiences: [{ role: "QA Engineer", company: "Nexfolio", location: "", start_date: "01/2024", end_date: "02/2025", description: "" }],
      education: [],
      profileProjects: [],
    });

    expect(snapshot.title).toBe("Publish Tester");
    expect(snapshot.headline).toBe("QA engineer");
    expect(snapshot.profile.email).toBe("");
    expect(snapshot.profile.skills).toEqual(["Playwright"]);
    expect(snapshot.experiences[0]?.company).toBe("Nexfolio");
  });

  it("includes the stored email only when Contact is enabled", () => {
    const snapshot = buildPublishedPortfolioSnapshot({
      draft: { enabled: ["Contact"], titleLinked: false, title: "Publish Tester" },
      profile: { first_name: "Publish", last_name: "Tester", email: "owner@example.com" },
      experiences: [],
      education: [],
      profileProjects: [],
    });
    expect(snapshot.profile.email).toBe("owner@example.com");
  });
});
