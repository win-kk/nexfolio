# Architecture — Nexfolio V2

## 1. Principle
Extend the existing hosted web application. Do not replace the stack as a first step.

Known foundation: Next.js 15 App Router, React 19, TypeScript, Supabase Auth/Postgres/RLS/Storage, Vercel, and existing profile/resume/portfolio/AI routes plus Playwright/Vitest. Inspect current code and schema before relying on this list.

## 2. Mandatory discovery
Before each feature:
1. Read this spec and relevant current docs.
2. Inspect routes, components, hooks, server actions, types, migrations, and tests.
3. Trace full read/write path and RLS.
4. Identify reusable code.
5. Write a short plan, file list, data impact, and test plan.
6. Confirm whether a migration is necessary.
7. Implement a coherent vertical slice.
8. Run lint, typecheck, unit tests, build, and relevant E2E tests.
9. Update docs and report exact results.

Never assume an old audit describes current code.

## 3. Suggested domain model
Existing schema already includes profiles, experience, education, skills, projects, resumes, website publications, AI logs, and related objects. Reuse and extend first.

Potential entities (conceptual names, not approved SQL):
- cover_letters: owner, title, target role, company, content, linked resume, status, timestamps.
- opportunities: owner, company, role, source URL, job description, status, dates, notes, metadata.
- opportunity_events: opportunity, owner, event type, note, occurred_at.
- opportunity_assets: opportunity, resume / cover-letter references.
- profile_custom_sections: owner, section key, title, sort order, structured entries.
- career_goals: owner, goal type, target, preferences, updated_at.

Do not create tables until existing schema is inspected, equivalents ruled out, access patterns and RLS documented, migration/rollback written, generated types updated, and owner-isolation tests added.

## 4. Data ownership and privacy
- Every private career record has explicit owner and RLS.
- Public pages read only sanitised publication snapshots.
- Public server routes use the existing cookie-free public client pattern.
- Never expose private tables, draft content, internal IDs, AI logs, or account data to anon.
- Public snapshots are allow-listed, not copied wholesale.
- Contact details are off by default and separately opt-in.
- Unpublish removes public access and returns HTTP 404.
- Validate ownership server-side for every mutation.
- Never trust client-supplied user IDs or publication flags.

## 5. Resume snapshots
Master profile is source of truth. A resume is a working snapshot. Refresh from profile is explicit and shows a diff. Tailoring modifies only the selected resume after acceptance. PDF must be selectable text and preserve standard page sizes. DOCX needs a true document export adapter; never rename HTML/PDF.

## 6. AI service
- Provider calls server-side only; keys never enter browser bundles.
- Authenticate and enforce per-user quotas.
- Demo uses labelled canned examples and no provider calls.
- Provider failure is a first-class state; never return blank output or fake success.
- Use schema-validated structured output and post-validation against source facts.
- Log model, latency, outcome, usage, and safe error category; avoid unnecessary personal data.
- Support provider abstraction, but never silently send private data to an unapproved provider.

## 7. Reliability
Use atomic server operations for multi-record writes. Make retries safe and use idempotency where duplicate creation is possible. Surface unsaved changes and failed saves. Prevent publish while loading, saving, or stale. Implement loading/empty/success/partial-failure/retry states. Add pagination and indexes based on actual usage.

## 8. Security and operations
- Keep secrets in Vercel environment variables.
- Separate preview and production Supabase projects before write-capable E2E tests.
- Never run account-creating or destructive tests against production.
- Rate-limit AI and import endpoints.
- Validate upload type, size, ownership, and path.
- Restrict external URL previews and guard against SSRF.
- Preserve security headers and CSP.

## 9. Integrations
Import: JSON first, then scoped parsing if viable. Calendar: opt-in reminders. Email: draft assistance or manual links first; no sending without explicit approval. Job sources: user-provided URL or pasted description first; avoid brittle scraping.

## 10. Migration discipline
Use additive, reversible migrations. Never rewrite applied migrations. Document env vars and migration order. Verify preview/production isolation. No schema deployment without rollback and owner-data tests.
