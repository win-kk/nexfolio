import { describe, expect, it } from "vitest";
import { makePublicResumeDocument } from "./resume-snapshot";

const baseDocument = {
  sections: ["Professional summary", "Experience", "Skills"],
  profile: {
    first_name: "Alex",
    last_name: "Morgan",
    headline: "Engineer",
    email: "alex@example.com",
    location: "Chiang Mai",
    website_url: "https://example.com",
    summary: "Builds useful tools.",
    skills: ["TypeScript", "SQL"],
    phone: "555-0100",
  },
  profileSnapshot: {
    name: "Alex Morgan",
    headline: "Engineer",
    summary: "Builds useful tools.",
    skills: "TypeScript, SQL",
  },
  experiences: [{ role: "Intern", company: "Northstar", location: "Remote", start_date: "06/2025", end_date: "Present", description: "Shipped UI", secret: "nope" }],
  education: [{ school: "CMU", degree: "BS", field: "SE", start_date: "2025", end_date: "2029" }],
  projects: [{ title: "Planner", description: "Study app", project_url: "https://example.com/p" }],
};

describe("makePublicResumeDocument", () => {
  it("omits email, location, and website unless the owner opted in", () => {
    const snapshot = makePublicResumeDocument(baseDocument);
    expect(snapshot.includeContact).toBe(false);
    expect(snapshot.profile.email).toBe("");
    expect(snapshot.profile.location).toBe("");
    expect(snapshot.profile.website_url).toBe("");
    expect(snapshot.profile.first_name).toBe("Alex");
  });

  it("keeps contact fields when includeContact is true", () => {
    const snapshot = makePublicResumeDocument({ ...baseDocument, includeContact: true });
    expect(snapshot.profile.email).toBe("alex@example.com");
    expect(snapshot.profile.location).toBe("Chiang Mai");
    expect(snapshot.profile.website_url).toBe("https://example.com");
  });

  it("drops disabled sections and private editor fields", () => {
    const snapshot = makePublicResumeDocument(baseDocument);
    expect(snapshot.education).toEqual([]);
    expect(snapshot.projects).toEqual([]);
    expect(snapshot.experiences).toEqual([
      { role: "Intern", company: "Northstar", location: "Remote", start_date: "06/2025", end_date: "Present", description: "Shipped UI" },
    ]);
    expect(snapshot.profile).not.toHaveProperty("phone");
    expect(snapshot.experiences[0]).not.toHaveProperty("secret");
  });

  it("clears summary and skills when those sections are off", () => {
    const snapshot = makePublicResumeDocument({ ...baseDocument, sections: ["Experience"] });
    expect(snapshot.profile.summary).toBe("");
    expect(snapshot.profile.skills).toEqual([]);
    expect(snapshot.profileSnapshot.summary).toBe("");
  });
});
