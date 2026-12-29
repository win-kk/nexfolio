# Performance and Lighthouse

Recorded on 2026-12-29 against a local production build (`next build` + `next start`) with no Supabase credentials. Unconfigured deploys serve demo public pages at `/p/demo` and `/r/demo`.

## Method

1. `npm ci && npm run build`
2. `NEXT_PUBLIC_APP_URL=http://localhost:3000 npm run start -- --port 3000`
3. Lighthouse 12.8.2, headless Chrome, categories: performance, accessibility, best practices, SEO
4. URLs: `/`, `/p/demo`, `/r/demo`

Command shape:

```bash
npx lighthouse@12.8.2 http://localhost:3000 --only-categories=performance,accessibility,best-practices,seo --chrome-flags="--headless --no-sandbox --disable-gpu"
```

## Scores

| Page | Performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- |
| `/` | 97 | 95 | 100 | 100 |
| `/p/demo` | 99 | 95 | 100 | 100 |
| `/r/demo` | 97 | 95 | 100 | 100 |

All four categories meet the 95+ target on the landing page and both public demo pages.

## Remaining audit notes

- Accessibility stays at 95 because of color-contrast findings on existing brand pink (`#F47BB5` on `#FBF7EE`) and public-page `text-slate-400` dates. Those are visual tokens, not platform config.
- Production HSTS is sent on Vercel and whenever `NEXT_PUBLIC_APP_URL` is HTTPS. Local HTTP runs omit HSTS so Chrome does not pin `localhost` to HTTPS.

## Bundle snapshot

From `next build` on this branch:

- Shared First Load JS: 103 kB
- Landing `/`: 110 kB First Load JS
- Public portfolio `/p/[slug]`: 103 kB
- Public resume `/r/[slug]`: 104 kB

`next/font` already self-hosts Source Sans 3, Fraunces, and Source Serif 4. The resume face is not preloaded on every route.
