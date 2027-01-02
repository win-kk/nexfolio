# Nexfolio V2 implementation roadmap

This is a delivery sequence, not a claim that features are already implemented. Update status only with evidence.

## Phase 0 — truth, safety, foundation
- [ ] Re-audit main and active branches; reconcile PRD, roadmap, audit, QA.
- [ ] Fix portfolio publish race: cannot publish until correct account data is loaded and saved.
- [ ] Fix AI provider errors with actionable UI and retry; verify in preview.
- [ ] Return real HTTP 404 for unpublished resume and portfolio URLs.
- [ ] Verify public snapshot allow-lists and private-by-default contact fields.
- [ ] Isolate preview Supabase from production before write-capable E2E tests.
- [ ] Establish visual, accessibility, performance, and functional baselines.
- [ ] Define migration and rollback process.
**Exit:** No known critical privacy race; core profile/resume/portfolio flows pass in isolated staging.

## Phase 1 — universal product foundation
- [ ] Replace student-centric / job-seeker-only copy with universal positioning.
- [ ] Introduce goal-based onboarding with optional career modes.
- [ ] Make profile sections modular, reorderable, optional, evidence-friendly.
- [ ] Improve profile import/export and incomplete-profile handling.
- [ ] Redesign dashboard around next actions and recent work.
- [ ] Support English and Thai UI foundations.
**Exit:** Student, professional, freelancer, founder, and career changer can all create a meaningful profile without irrelevant required fields.

## Phase 2 — career asset parity
- [ ] Resume template gallery driven by real renderable definitions.
- [ ] ATS-conscious layouts and reliable PDF export.
- [ ] Per-resume section ordering, visibility, independent snapshots.
- [ ] Cover letter create/edit/duplicate/export.
- [ ] Link resume and letter versions to an opportunity.
- [ ] Evidence-grounded AI tailoring with per-change diff and undo.
- [ ] DOCX only after true export implementation and tests.
**Exit:** Create role-specific resume and cover letter from one profile, review each AI edit, export usable files.

## Phase 3 — opportunity management
- [ ] Opportunity create/edit/archive/delete.
- [ ] Pipeline board and table views.
- [ ] Job description analysis and requirement-to-evidence mapping.
- [ ] Linked assets: resume and cover letter.
- [ ] Activity history, next action, deadline, reminders.
- [ ] Search, filters, responsive mobile views.
- [ ] Import pasted text and user-provided URLs with safe parsing.
**Exit:** Manage an application from saved opportunity through outcome and know the next action.

## Phase 4 — portfolio differentiation
- [ ] Theme gallery with genuine layout differences.
- [ ] Strong project case studies and media.
- [ ] Per-section and per-field disclosure controls.
- [ ] Preview matches public renderer.
- [ ] Metadata, SEO, canonical URLs, sitemap, HTTP 404.
- [ ] Vanity slug and share tools.
- [ ] Privacy-respecting analytics.
**Exit:** Publish a polished responsive personal site without accidental disclosure.

## Phase 5 — trusted AI career copilot
- [ ] Job description analysis.
- [ ] Resume tailoring with evidence and diffs.
- [ ] Cover letter drafting.
- [ ] Interview practice based on actual profile evidence.
- [ ] Career gap and transferable-skill exploration.
- [ ] Provider abstraction, health/status, quotas, clear errors.
- [ ] Evaluation set for every supported workflow.
**Exit:** Suggestions are grounded, editable, explainable, and reliably available or honestly unavailable.

## Phase 6 — integrations and growth
- [ ] Calendar reminders, opt-in.
- [ ] Email drafting or export; no auto-send by default.
- [ ] Custom domains.
- [ ] Additional import formats.
- [ ] Usage analytics and feedback.
- [ ] Pricing only after a real premium feature and cost model exist.

## Prioritisation
Fix privacy, data loss, authentication, and correctness before new features. Then complete profile → resume/letter → opportunity → outcome. Polish and growth follow demonstrated use.

Each checkbox becomes a small PR or tightly related PRs. Keep main deployable. Do not implement all phases in one giant change.
