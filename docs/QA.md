# Nexfolio QA

Browser tests and the production smoke checklist. ROADMAP items: 1.8, 2.10, 2.11.

## Automated suite

Playwright lives in `e2e/`. CI runs the **non-env** suite on every pull request: no Supabase credentials, so the app stays in the browser demo.

```bash
npm ci
npx playwright install --with-deps chromium
npm run test:e2e
```

That command builds and starts the app locally when `PLAYWRIGHT_BASE_URL` is unset. Use `http://localhost:3000` for local runs. `/demo` redirects with the request host, and a `127.0.0.1` visit can drop the demo cookie.

### What the non-env suite covers

- Landing renders and CTAs route to `/signup`, `/login`, and `/demo` on desktop and at 375px
- Demo: create/save profile, unlock resumes, create a resume, open preview
- Demo website builder preview
- Signed-out `/dashboard` opens the demo when Supabase env is missing
- Print route shows the not-found page in the unconfigured demo (print is account-only)
- Missing `/p/[slug]` and `/r/[slug]` return HTTP 404 and stay out of `sitemap.xml`
- axe-core checks on landing, auth, and dashboard home. Auth and dashboard home fail CI on serious/critical violations. Existing landing color-contrast findings are recorded and do not fail CI.
- axe-core scans of profile, resumes, website, templates, and assistant are recorded under `test-results/a11y-*.json` and do not fail CI
- Visual smoke screenshots under `test-results/visual/`

### Env-gated suite (real Supabase)

Auth, signed-out dashboard redirects, print, and publish/unpublish run only when the target deploy has Supabase configured. They are skipped otherwise.

Point env-gated runs at a Vercel preview or a local server whose Supabase project is **not** production. Do not run them against [https://nexfolio-plum.vercel.app](https://nexfolio-plum.vercel.app), and do not run them against a local `.env.local` that still uses the production Supabase project. As of this writing, this app’s Vercel preview environment shares that production project, so a preview URL is not a safe env-gated target until preview has its own database. Auth and publish specs skip when they detect the production host, a current Nexfolio `*.vercel.app` preview, or the production Supabase project.

```bash
PLAYWRIGHT_BASE_URL=https://<preview-host-with-non-production-supabase> npx playwright test
```

The suite detects a configured deploy by requesting signed-out `/dashboard` and expecting a redirect to `/login`. Auth and publish specs also skip when `PLAYWRIGHT_BASE_URL` is the production host or `NEXT_PUBLIC_SUPABASE_URL` is the production project.

Optional account reuse:

```bash
E2E_USER_EMAIL=you@example.com E2E_USER_PASSWORD='...' \
PLAYWRIGHT_BASE_URL=https://<preview-host-with-non-production-supabase> npx playwright test --grep @env
```

If those variables are omitted, the suite signs up a unique `example.com` address. Auth and publish teardowns then delete that account through Settings, including when the test fails. Reused `E2E_USER_EMAIL` accounts are left in place. Account deletion needs `SUPABASE_SERVICE_ROLE_KEY` on the target deploy. If the project requires email confirmation, signup stops after the “check your email” message and publish tests skip until a confirmed `E2E_USER_EMAIL` is provided.

To run the env-gated suite against a local server, put a non-production `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in the environment, leave `PLAYWRIGHT_BASE_URL` unset, and run `npm run test:e2e`. The local server also needs `SUPABASE_SERVICE_ROLE_KEY` so teardown can delete the accounts it created.

GitHub Actions does not store Supabase secrets for this suite. Run the env-gated job from a machine that can reach a non-production preview or local Supabase.

## Manual production smoke (ROADMAP 1.8)

Use [https://nexfolio-plum.vercel.app](https://nexfolio-plum.vercel.app) after Supabase env and migrations are in place.

1. Open `/signup`. Confirm there is no missing-credentials banner. Create a test account, or sign in if confirmation email is required.
2. Open `/dashboard` signed out. Confirm the redirect to `/login?next=/dashboard`.
3. Open `/demo`. Confirm the Demo badge and that edits stay labeled as demo.
4. Sign in. Save a master profile with name, headline, skills, and one experience or education row. Use `MM/YYYY` dates.
5. Confirm Resumes and Website unlock.
6. Create a resume, open preview, then Export PDF / the print route. Confirm the document renders and Download PDF is present.
7. Publish the resume. Copy `/r/[slug]`. Open that URL in a signed-out window. Confirm the resume renders.
8. Unpublish the resume. Reload `/r/[slug]` signed out. Confirm the not-found page.
9. Create or edit the portfolio, save, then publish. Copy `/p/[slug]`. Open it signed out. Confirm the portfolio renders.
10. Unpublish the portfolio. Reload `/p/[slug]` signed out. Confirm the not-found page.
11. Request a password reset from `/forgot-password` and confirm the success message. Completing the email link is a staging check.
12. Sign out. Confirm `/dashboard` redirects to login again.

Record the date, deploy URL, test account email, public slugs, and pass/fail for steps 7–10.

## Production smoke test

Run on 2026-12-29 against [https://nexfolio-plum.vercel.app](https://nexfolio-plum.vercel.app) after production deploy `dpl_FBeUb9PZqVjzWEkhZts3k1exkykA` of `c8a7e11`. App code was not changed for this run. Throwaway accounts were deleted through Settings.

| Check | Result | Notes |
| --- | --- | --- |
| Production deploy of `c8a7e11` is live | Pass | `/signup` has no missing-credentials banner. |
| Signup with a throwaway email | Pass | Auto-confirmed and landed on `/dashboard`. |
| Save master profile | Pass | Name, headline, contact, skills, and one role saved. |
| Create resume | Pass | Professional template saved to the account. |
| Publish resume and open `/r/[slug]` signed out | Pass | Public resume rendered the saved name and role. |
| Resume contact hidden unless opted in | Pass | Default public resume omitted email and website. Opt-in then showed them. |
| Publish portfolio and open `/p/[slug]` signed out | Pass | After the editor finished loading, the public page showed the saved name. |
| Portfolio contact hidden unless opted in | Pass | After the editor finished loading, Contact stayed off and the public page omitted email. Enabling Contact then published the email. |
| Portfolio view count increments | Pass | Settings count went from 1 to 2 after another signed-out `/p/[slug]` visit. |
| AI assistant job match | Fail | Analyze match returned “No output generated. Check the stream for errors.” |
| Unpublish resume and portfolio | Pass | Signed-out visitors saw “This page is not here.” |
| Unpublished `/p` and `/r` HTTP 404 | Fail | Those URLs returned HTTP 200 with the not-found page. A missing marketing route returned HTTP 404. |
| Delete test account | Pass | Settings delete redirected to login. The deleted credentials then failed sign-in. |
| Security headers (`curl -I /`) | Pass | CSP, HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, Referrer-Policy, Permissions-Policy, and `X-DNS-Prefetch-Control` were present. `X-Powered-By` was absent. |
| `robots.txt` | Pass | HTTP 200. Disallows `/dashboard`, `/auth/`, `/demo`, and `/update-password`. Sitemap URL is present. |
| `sitemap.xml` | Pass | HTTP 200. Lists `/`, `/login`, `/signup`, and current public slugs. |
| OG image `/opengraph-image` | Pass | HTTP 200 `image/png`, 1200×630. |

### Bugs found

1. **Publishing a portfolio before the editor finishes loading can publish demo content and contact details.**
   - Repro: create an account, save a profile with a distinct name and email, open Website, click Create website, then click Publish website while the editor still shows “Loading your saved portfolio…”, demo name Alex Morgan, and Contact checked.
   - Actual: the public URL used an `alex-morgan-…` slug. A signed-out visit showed Alex Morgan, demo projects Campus Connect and Study Planner, and the account profile email.
   - Expected: publish stays unavailable until account portfolio data loads, and the public page uses the saved profile with contact hidden unless Contact is enabled.
   - A second run that waited until Display name showed the saved profile published the correct private-contact page.

2. **Live AI job match fails on production.**
   - Repro: sign in, save a profile with skills, open `/dashboard/assistant`, click Analyze match.
   - Actual: the assistant shows “No output generated. Check the stream for errors.” Runtime logs for `/api/ai/job-match` show Vercel AI Gateway `403 customer_verification_required`: free Gateway credit needs a credit card on the Vercel account.
   - Expected: a signed-in match returns grounded skills, or the UI shows the Gateway configuration error.

3. **Unpublished public resume and portfolio URLs return HTTP 200.**
   - Repro: publish a resume or portfolio, unpublish it, then `curl -I` the old `/r/[slug]` or `/p/[slug]`.
   - Actual: HTTP 200 and the branded “This page is not here.” page. `curl -I /this-route-does-not-exist` returned HTTP 404.
   - Expected: unpublished public URLs return HTTP 404.

Observation: `https://nexfolio-plum.vercel.app/r/publish-tester-professional-44ac5d4b` was still public during this run and listed in the sitemap. It was not created by this smoke test.

## Accessibility notes (ROADMAP 2.10)

CI fails on serious or critical axe violations for login, signup, forgot-password, and the demo dashboard home. Landing still has accent color-contrast findings; those are written to the CI artifact. Profile, resume studio, website builder, templates, and assistant findings are also artifacts instead of merge blockers.
