# Nexfolio PRD

**Your Career. Your Next.**  
Status: foundation PRD from the current codebase, not a shipped-product claim. Feature status is what the code does today.

## Problem

People keep career history in scattered files, then rebuild a resume and a personal site for every opportunity. Existing tools usually do one job well: a resume PDF, a job tracker, or a designed portfolio. Nexfolio’s intended product is one private master profile that feeds tailored resumes and a published portfolio.

Today the public deploy is a browser demo. Account persistence and publishing exist in code and need a configured Supabase project.

## Target users

| Persona | Goal | Current fit |
| --- | --- | --- |
| Student / early career | First resume, internship applications, a simple public page | Demo copy and sample data target this user (`profile-editor.tsx` defaults) |
| Working professional | Several tailored resumes from one history | Resume studio supports independent snapshots in account mode |
| Portfolio-minded maker | A shareable one-page site | Website builder exists; public themes are accent-only; no media |

Out of scope for now: recruiters, teams, and hiring workflows.

## Jobs to be done

1. Capture career history once and keep it private.
2. Produce a tailored resume for a specific role without rewriting the master profile.
3. Export or share that resume.
4. Publish a one-page portfolio from the same profile.
5. See how a job description overlaps with real skills.
6. Try the product before creating an account.

## Feature inventory (as built)

Status key: **working** = implemented in UI and wired for the stated mode; **partial** = present with important gaps; **stubbed** = UI or schema only; **missing** = not in the product.

| Feature | Status | Evidence |
| --- | --- | --- |
| Public demo without signup | working | `use-demo-state.ts`; production currently has no Supabase env |
| Email/password signup and login | partial | Routes and actions exist; production signup reports credentials missing |
| Google OAuth | partial | Login only (`login/page.tsx:32`); needs Supabase provider config |
| Session refresh middleware | partial | `src/middleware.ts` runs; root `middleware.ts` unused; no route protection |
| Master profile editor | partial | Demo saves to `localStorage`. Account mode calls `save_master_profile`. Date value `Present` is unsafe |
| Profile-first unlock of resumes/website | working | `use-profile-status.ts`; client gate only |
| Resume create, duplicate, delete, rename | partial | Account mode persists. Demo create does not store a full document |
| Resume section and content tailoring | working | `resume-manager.tsx` edit modal |
| Four resume layouts | partial | Professional, Modern, Minimal, Executive. Executive has a two-column print CSS. Thumbnails are grey bars |
| Refresh resume from profile | working | Account mode reloads profile tables |
| Resume PDF | partial | Browser print on `/dashboard/resumes/[id]/print` and public `/r/[slug]`. Not a generated PDF file |
| Publish / unpublish resume | partial | Account + Supabase only |
| Template gallery | partial | Four hardcoded layouts. DB `template_catalog` unused |
| One-page portfolio editor | partial | Themes are accent colors. Preview omits several sections |
| Publish / unpublish portfolio | partial | `website_publications`; production 404s without Supabase |
| Public `/p/[slug]` and `/r/[slug]` | partial | Implemented; 404 on current production |
| Career assistant | stubbed | Local keyword match; labeled “No AI API calls” |
| Media uploads | missing | Schema and bucket exist; no UI |
| Real AI writing / tailoring | missing | `AI_PROVIDER_API_KEY` unused |
| Analytics, custom domains, multi-page sites | missing | Premium copy only (`website-builder.tsx:226`) |
| Payments | missing | Stripe env unused; `subscription_accounts` unused |
| Password reset, account export/delete | missing | Settings is sign-out or demo reset |
| `use-demo-state` | working | Browser-only; keys prefixed `nexfolio-demo-` |

## Competitive position

| Product | What it is | Nexfolio today |
| --- | --- | --- |
| Reactive Resume | Open-source resume builder, import, PDF / share link | Weaker editor and templates; intended edge is profile + portfolio together |
| Read.cv | Profile + Sites. Acquired by Perplexity; shut down in 2025 | Vacant “beautiful professional page” niche. Nexfolio public pages are still generic |
| Teal | Resume builder, job match, tracker, AI credits | Teal is ahead on AI, ATS, and job tracking. Nexfolio assistant is keyword overlap only |
| Kickresume | AI resume builder plus a simple personal site | Similar bundle on paper. Nexfolio has no AI writing and no production publish |
| Framer | Designed portfolio sites, custom domains on paid plans | Framer wins on visual craft. Nexfolio wins only if profile → resume → site stays one system |

Position to earn: the connected career workspace. One private profile, many resumes, one public site, with honest AI later. Do not market AI until a model is actually called.

## Success metrics

Track after production auth works. Until then the only honest metric is “demo completion in one browser.”

| Metric | Why |
| --- | --- |
| Signup → saved master profile | Activation |
| Profile → first saved resume | Core loop |
| Resume export or public resume link created | Outcome |
| Portfolio published | Outcome |
| Week-2 return and profile edit | Retention |
| Public page views per published slug | Distribution |
| Assistant sessions that open a tailored resume | AI usefulness, once AI exists |

Do not use keyword-match percentage as a hiring or quality score. The UI already says it is not a hiring score (`assistant/page.tsx:89`).

## Roadmap

Acceptance is binary. Implementation sequencing lives in `docs/ROADMAP.md`.

### P0 — make the current product true

| Item | Acceptance |
| --- | --- |
| Configure production Supabase and apply only `20261221*` migrations | `/signup` no longer shows the missing-credentials banner; a new user can sign in |
| One migration series and matching setup docs | Fresh SQL apply creates `website_publications`; app queries succeed |
| One middleware file | Build manifest points at the remaining file; session refresh still works |
| Profile save accepts `Present` and empty end dates | Saving a current role succeeds; reload shows a stable date format |
| Landing and dashboard expose sign-in when accounts work | Signed-out user can reach `/login` from `/` and `/dashboard` |
| Published pages work on production | Owner can publish; `/p/[slug]` and `/r/[slug]` render for a signed-out visitor; unpublish returns 404 |

### P1 — usable career workspace

| Item | Acceptance |
| --- | --- |
| Demo resumes snapshot full profile content | Demo preview shows experience, education, skills, projects |
| Resume print/PDF available in demo or clearly unavailable | No dead “Export PDF” path |
| Website preview matches the public renderer | Experience, education, skills, contact appear in preview when enabled |
| Public resume contact is an explicit choice | Email/phone/location omitted unless the owner includes them |
| Unified visual system on auth, profile, templates, assistant, website | No navy/slate leftover on those screens |
| Mobile landing nav and wrapping headlines | 375px width: all landing sections reachable, no horizontal clip |
| SEO basics | Public pages have unique titles; `robots.txt` exists |

### P2 — category features

| Item | Acceptance |
| --- | --- |
| Real AI assistant with server-side key | Job paste returns suggestions grounded in the saved profile; key never ships to the browser |
| More resume templates from `template_catalog` | Gallery lists catalog rows; applying one changes the rendered resume |
| Media on portfolio | Owner uploads an image; public page shows it; unpublished assets stay private |
| Password reset and account deletion | User can reset password and delete stored career data |
| Custom domain or stable vanity slug | Published site reachable at a user-chosen path |
| Payments | Premium flag in `subscription_accounts` gates a real paid feature |

## Non-goals for the next cycle

- Recruiter search or social feed
- Inventing experience in AI output
- Multi-tenant team workspaces
- Native mobile apps
