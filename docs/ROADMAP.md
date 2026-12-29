# Nexfolio roadmap

PR-sized work. Each item names an owner role, dependencies, and a done check. Product priority is in `docs/PRD.md`. Findings are in `docs/AUDIT.md`.

Do not start Phase 3 AI or Phase 4 growth until Phase 1 P0 items that affect production truth are done.

## Status

| ID | Status | Notes |
| --- | --- | --- |
| 1.6 | done | Configured deploys send signed-out `/dashboard` to `/login`. `/demo` sets a labeled demo cookie. Missing env keeps the browser demo open. |
| 1.7 | done | Landing and dashboard chrome expose Sign in and Create account. |
| 2.1 | done | Three tiers: marketing brand, calm workspace, public documents. `.nex-app` remaps are removed. |
| 2.2 | done | Login and signup match the brand. Forgot-password and update-password pages use Supabase recovery. Staging still needs a live reset email check. |
| 2.3 | done | Profile editor uses workspace primitives, chip skills, mobile section nav, and date fields with Present/MM/YYYY hints. Date save/normalize stays on the dates helper from main. |
| 2.4 | done | Landing has a mobile menu, wrapping headlines, and Sign in. |
| 2.5 | done | Shared resume renderer covers preview, print, and `/r/[slug]`. Demo create stores a full document. |
| 2.6 | done | Shared portfolio renderer covers editor preview and `/p/[slug]`. |
| 2.7 | done | Resume card actions are in a menu. Preview and edit use the shared focus-trapped Dialog. |
| 2.8 | done | Public resume contact is opt-in and off by default. Publish still uses `makePublicResumeDocument`. |
| 2.9 | done | Public pages set the person’s name and headline. `/robots.txt` and `/sitemap.xml` return 200. Canonical URLs use `NEXT_PUBLIC_APP_URL`. |
| 3.1 | done | Server routes under `/api/ai` call Vercel AI Gateway. The model id is `google/gemini-3.5-flash-lite`. Usage is logged to `ai_generation_logs`. |
| 3.2 | done | Job match streams matched and missing skills with profile citations. The UI still says the result is not a hiring score. |
| 3.3 | done | Resume tailoring returns per-edit diffs. Accept writes only that resume document. |
| 3.4 | done | Zod output plus post-filters drop invented employers, degrees, dates, and metrics. Empty profiles are refused. |
| 3.5 | done | Signed-in users have hourly and daily quotas. Signed-out demo uses canned sample responses and never calls the provider. |
| 3.6 | done | `docs/evals/` stores the 10 JD × sparse/rich groundedness run. |
| 4.2 | done in code | Media uploads to `career-assets`. Apply `20261229030000` before live uploads. |
| 4.3 | done in code | Vanity slugs redirect old public URLs. Apply `20261229040000`. Custom domains stay out of scope. |
| 4.4 | done in code | Account export and delete. Delete needs `SUPABASE_SERVICE_ROLE_KEY`. |
| 4.5 | done in code | Portfolio view counts. Apply `20261229050000` and set `VIEW_HASH_SECRET`. |
| 4.7 | done | Public portfolio has stronger type, optional image slots, optional footer, and Minimal serif / Modern sans / Dark themes. |
| 4.8 | done | `npm audit` is clean after a PostCSS override. Next stays on 15.5.31. |

## Phase 1 — Foundation and cleanup

| ID | Work | Owner | Depends | Status | Done when |
| --- | --- | --- | --- | --- | --- |
| 1.1 | Configure Vercel + Supabase env for production and preview. Apply only `20261221000000`–`20261221050000`. | backend | — | project exists; later migrations and live signup still need apply/verify | Production `/signup` has no missing-credentials banner; a test user can sign in |
| 1.2 | Archive or delete `0001`–`0006`. Rewrite `docs/supabase-setup.md` to the `20261221*` series only. | backend | 1.1 | done | Fresh project SQL apply matches `database.types.ts`; setup doc does not mention `websites` as the live table |
| 1.3 | Delete unused root `middleware.ts`. Keep `src/middleware.ts`. Decide `getUser()` vs `getClaims()` and use one. | backend | — | done | `next build` middleware name is the remaining file; session cookie still refreshes |
| 1.4 | Commit a lockfile. Add `typecheck` script. Run lint, typecheck, and build in CI. | backend | — | done | CI fails if `tsc --noEmit` fails; `npm ci` works |
| 1.5 | Fix `nexfolio_parse_date` / editor so `Present`, empty, `MM/YYYY`, `YYYY`, and ISO dates save. Normalize dates on load. | backend | 1.1 | done in code; live save still needs 1.1 | Saving a current role with end `Present` succeeds; reload shows one date format |
| 1.6 | Stop treating a configured deploy as an open demo. Signed-out users on `/dashboard` see sign-in, with an explicit “try demo” path if kept. | frontend | 1.1 | done | With Supabase env set, signed-out `/dashboard` does not silently edit `localStorage` as if it were the account |
| 1.7 | Add Sign in / Create account to landing and dashboard chrome. | frontend | 1.6 | done | From `/` a signed-out user can reach `/login` and `/signup` in one click |
| 1.8 | Publish smoke test: create profile, resume, portfolio, publish, open public URLs signed out, unpublish. | QA | 1.1, 1.5 | blocked: needs production credentials | Checklist recorded; unpublish returns 404 |
| 1.9 | Confirm anon cannot read `content`, `draft_content`, or `password_hash`. | security | 1.1 | grants reasserted; live REST check needs 1.1 | REST select of those columns as anon fails |
| 1.10 | Remove or quarantine dead `[section]` stub and unused root middleware after 1.3. | frontend | 1.3 | done | Unknown `/dashboard/foo` 404s or redirects; no stub “coming soon” page |

## Phase 2 — UI/UX overhaul

Follow `docs/DESIGN.md`. Marketing, workspace, and public pages use separate tiers.

| ID | Work | Owner | Depends | Status | Done when |
| --- | --- | --- | --- | --- | --- |
| 2.1 | Add Tailwind tokens and shared Button, Input, Card, Dialog. Remove `.nex-app` `!important` remaps as screens migrate. | frontend | 1.10 | partial | New primitives used on at least auth + profile; no navy primary buttons on those screens |
| 2.2 | Restyle login and signup to the brand system. Add password reset. | frontend | 2.1, 1.1 | done | Auth screens match landing tokens; reset email flow works on staging |
| 2.3 | Restyle profile editor; chip skills; mobile section nav; date inputs. | frontend | 2.1, 1.5 | open | Profile save still works; 375px layout usable without horizontal scroll |
| 2.4 | Landing mobile nav, wrapping headlines, Sign in CTA. | frontend | 2.1 | done | 375px: Product / How it works / Demo / Sign in reachable |
| 2.5 | Shared resume renderer for preview, print, and `/r/[slug]`. Demo create stores a full document. | frontend | 2.1 | open | Demo preview shows real sections; print matches preview |
| 2.6 | Shared portfolio renderer for editor preview and `/p/[slug]`. | frontend | 2.1 | open | Enabled sections in preview match the public page |
| 2.7 | Resume card actions into a menu; dialog focus trap. | frontend | 2.5 | open | Keyboard can open, tab, Escape, and close the preview |
| 2.8 | Public resume contact opt-in. | frontend | 2.5 | server/DB done | Default publish omits email unless the owner enables contact |
| 2.9 | Per-page metadata, `robots.txt`, sitemap for public slugs. | frontend | 1.8 | done | `/r/[slug]` title includes the person’s name; `/robots.txt` 200 |
| 2.10 | Accessibility pass: 12px minimum labels, contrast, skip link, reduced motion already present. | QA | 2.1–2.7 | open | Checklist on landing, auth, profile, resume, public pages |
| 2.11 | Browser tests for demo profile unlock and, on staging, login + publish. | QA | 1.8, 2.5 | open | CI or a documented staging job runs the flows |

## Phase 3 — Real AI features

| ID | Work | Owner | Depends | Done when |
| --- | --- | --- | --- | --- |
| 3.1 | Server route for AI. Key stays in `AI_PROVIDER_API_KEY`. Log usage to `ai_generation_logs`. | AI | 1.1, 1.4 | Browser network tab never contains the provider key |
| 3.2 | Replace keyword assistant with profile-grounded job match and gap notes. Keep the “not a hiring score” rule. | AI | 3.1 | Pasted JD returns matches that cite the user’s saved skills, including skills outside the old 15-item list |
| 3.3 | Suggest summary and bullet edits for one resume. User accepts or rejects each edit. | AI | 3.1, 2.5 | Accepted edit changes only that resume document |
| 3.4 | Guardrails: no invented employers, degrees, or metrics. | AI | 3.2, 3.3 | Eval set of empty-profile and sparse-profile prompts produces no fabricated history |
| 3.5 | Rate limit and auth on AI routes. | security | 3.1 | Signed-out demo cannot call the provider; signed-in user hits a quota |
| 3.6 | QA eval: 10 JDs, groundedness review. | QA | 3.4 | Written results stored with the PR |

## Phase 4 — Growth and polish

| ID | Work | Owner | Depends | Done when |
| --- | --- | --- | --- | --- |
| 4.1 | Drive template gallery from `template_catalog` or delete unused catalog rows. | frontend | 2.5 | Gallery count equals renderable templates |
| 4.2 | Media uploads to `career-assets` with owner-only storage policies. | backend | 1.9 | done in code; apply `20261229030000` | Public portfolio can show an uploaded image; signed-out user cannot read a private object |
| 4.3 | Vanity slug or custom domain for portfolios. | backend | 1.8 | done in code; apply `20261229040000`. Custom domains stay out of scope. | Owner can change slug; old slug 404s or redirects |
| 4.4 | Account export and delete. | backend | 1.1 | done in code; delete needs `SUPABASE_SERVICE_ROLE_KEY` | Delete removes profile, resumes, publications, and storage objects |
| 4.5 | Portfolio analytics: view counts, no third-party pixels by default. | backend | 1.8 | done in code; apply `20261229050000` and set `VIEW_HASH_SECRET` | Owner sees view count for their slug only |
| 4.6 | Payments only after a paid feature exists. Wire Stripe webhooks to `subscription_accounts`. | backend | 4.1 or 4.3 | skipped: no paid feature exists | Test checkout flips `tier`; unpaid user cannot use the paid feature |
| 4.7 | Public page visual design: type, project media, optional footer. | frontend | 2.6, 4.2 | Published portfolio is presentable as a personal site, not a default article |
| 4.8 | Resolve Next/PostCSS audit findings without an unplanned Next 16 jump, or schedule that upgrade. | security | 1.4 | Done. `npm audit` is clean after overriding PostCSS to 8.5.35; Next stays on 15.5.31 |

## Suggested first three implementation PRs

1. **1.2 + 1.3 + 1.4** — one schema, one middleware, lockfile and typecheck. Unblocks every later worker.
2. **1.1 + 1.5 + 1.8** — production credentials, date-safe profile save, publish smoke test.
3. **1.6 + 1.7 + 2.4** — auth entry points and a landing page that can actually start an account.
