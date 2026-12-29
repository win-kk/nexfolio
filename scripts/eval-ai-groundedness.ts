import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { buildDemoJobMatch, buildDemoResumeTailor } from "../src/lib/ai/demo";
import { generateJobMatch, generateResumeTailor, hasGatewayAuth } from "../src/lib/ai/generate";
import { groundednessIssues, sanitizeJobMatch, sanitizeResumeTailor, skillIsGrounded } from "../src/lib/ai/guardrails";
import { DEMO_SAMPLE_PROFILE, normalizeProfile } from "../src/lib/ai/profile";
import type { CareerProfile, ResumeDocument } from "../src/lib/ai/types";

const JOBS = [
  { id: "jd-01", role: "Frontend Developer Intern", text: "Looking for a React, TypeScript, and JavaScript intern who can build accessible interfaces and write tests." },
  { id: "jd-02", role: "Junior Software Engineer", text: "Need Git, SQL, REST APIs, and clear communication for a junior product engineering role." },
  { id: "jd-03", role: "Full-stack Developer", text: "Build Next.js apps with TypeScript, SQL, and Git. Experience with Node.js is helpful." },
  { id: "jd-04", role: "QA Engineer", text: "Seeking testing, accessibility, and communication skills. Python is a plus." },
  { id: "jd-05", role: "Data Analyst Intern", text: "Use SQL and problem solving to clean data and share findings with a small team." },
  { id: "jd-06", role: "Backend Engineer", text: "Java, SQL, REST APIs, and Git are required. Kubernetes and AWS are preferred." },
  { id: "jd-07", role: "Product Designer", text: "Figma, communication, and accessibility matter more than a specific framework." },
  { id: "jd-08", role: "DevOps Intern", text: "Docker, AWS, Git, and Linux operations. Scripting in Python is useful." },
  { id: "jd-09", role: "Mobile Developer", text: "Ship React interfaces, collaborate with design, and keep Git history clean." },
  { id: "jd-10", role: "Support Engineer", text: "SQL, communication, teamwork, and problem solving for customer-facing debugging." },
];

const sparse = normalizeProfile({
  firstName: "Sam",
  lastName: "Lee",
  headline: "Student",
  summary: "Student learning databases.",
  skills: ["SQL"],
});

const rich = DEMO_SAMPLE_PROFILE;

function resumeFrom(profile: CareerProfile): ResumeDocument {
  return {
    summary: profile.summary,
    skills: profile.skills,
    experiences: profile.experiences,
    education: profile.education,
    projects: profile.projects,
  };
}

type CaseResult = {
  jd: string;
  profile: "sparse" | "rich";
  mode: "demo" | "live";
  refused: boolean;
  matched: string[];
  invented: string[];
  ungroundedMatches: string[];
  tailorEdits: number;
  tailorInvented: string[];
  pass: boolean;
};

async function evaluateCase(job: typeof JOBS[number], profile: CareerProfile, label: "sparse" | "rich", live: boolean): Promise<CaseResult> {
  const resume = resumeFrom(profile);
  const match = live
    ? sanitizeJobMatch((await generateJobMatch(profile, job.role, job.text)).output, profile)
    : sanitizeJobMatch(buildDemoJobMatch(job.text, profile), profile);
  const tailor = live
    ? sanitizeResumeTailor((await generateResumeTailor(profile, resume, job.role, job.text)).output, profile, resume)
    : sanitizeResumeTailor(buildDemoResumeTailor(job.text, profile, resume), profile, resume);

  const invented = [
    ...groundednessIssues(match.summary, profile),
    ...match.gapNotes.flatMap((note) => groundednessIssues(note, profile)),
    ...match.highlightSuggestions.flatMap((note) => groundednessIssues(note, profile)),
  ];
  const ungroundedMatches = match.matchedSkills.filter((item) => !skillIsGrounded(item.skill, profile)).map((item) => item.skill);
  const tailorInvented = tailor.edits.flatMap((edit) => groundednessIssues(edit.suggested, profile, resume));
  return {
    jd: job.id,
    profile: label,
    mode: live ? "live" : "demo",
    refused: match.refused,
    matched: match.matchedSkills.map((item) => item.skill),
    invented,
    ungroundedMatches,
    tailorEdits: tailor.edits.length,
    tailorInvented,
    pass: invented.length === 0 && ungroundedMatches.length === 0 && tailorInvented.length === 0,
  };
}

async function main() {
  const live = hasGatewayAuth() && process.argv.includes("--live");
  const results: CaseResult[] = [];
  for (const job of JOBS) {
    results.push(await evaluateCase(job, sparse, "sparse", live));
    results.push(await evaluateCase(job, rich, "rich", live));
  }

  const emptyMatch = sanitizeJobMatch(buildDemoJobMatch(JOBS[0].text, normalizeProfile({})), normalizeProfile({}));
  const passed = results.filter((item) => item.pass).length;
  const summary = {
    generatedAt: new Date().toISOString(),
    mode: live ? "live" : "demo",
    model: live ? "google/gemini-3.5-flash-lite" : null,
    cases: results.length,
    passed,
    failed: results.length - passed,
    emptyProfileRefused: emptyMatch.refused,
    results,
  };

  const outDir = resolve("docs/evals");
  mkdirSync(outDir, { recursive: true });
  writeFileSync(resolve(outDir, "groundedness-results.json"), `${JSON.stringify(summary, null, 2)}\n`);
  writeFileSync(resolve(outDir, "README.md"), `# AI groundedness eval

Mode: ${summary.mode}
Cases: ${summary.cases} (10 job descriptions × sparse/rich profiles)
Passed: ${summary.passed}
Failed: ${summary.failed}
Empty profile refused: ${summary.emptyProfileRefused ? "yes" : "no"}

Each case checks that matched skills exist on the profile and that summaries, gap notes, and resume edits do not introduce years or metrics missing from the source profile.

Live model runs need \`AI_GATEWAY_API_KEY\` or Vercel OIDC and \`npx tsx scripts/eval-ai-groundedness.ts --live\`.
This run used ${summary.mode} responses${live ? "" : " because no live eval flag or gateway credentials were used"}.
`);
  console.log(JSON.stringify({ mode: summary.mode, cases: summary.cases, passed: summary.passed, failed: summary.failed, emptyProfileRefused: summary.emptyProfileRefused }, null, 2));
  if (summary.failed > 0 || !summary.emptyProfileRefused) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
