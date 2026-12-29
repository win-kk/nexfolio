# Nexfolio design

Current system as implemented, a screen-by-screen critique, and the target language later frontend work should converge on.

## Current system

Two languages are in the tree.

**A. Neo-brutalist career brand** — landing, dashboard home, resume studio, help, dashboard shell.

- Tokens in `src/app/globals.css:5-14`: ink `#171717`, paper `#fbf7ee`, white `#fffdf8`, pink `#f47bb5`, blue `#8cc9f5`, yellow `#f7d96b`, green `#a9d7a2`, purple `#c7b2ef`.
- Type: Arial / Helvetica (`globals.css:18`). Display class `.nx-display` is weight 900, tracking `-.065em` (`:23`). No webfont.
- Shape: 2px ink borders, hard offset shadows (`.nx-outline`, `.nx-card`, `.nx-button`), pill buttons.
- Motion: hover lift, `nx-float`, with `prefers-reduced-motion` override (`:40-42`).

**B. Navy SaaS leftover** — login, signup, profile editor, templates, assistant, website editor.

- `tailwind.config.ts`: `ink #101828`, `navy #142D52`, `blue #356AE6`, `mist #F5F7FB`, `shadow-soft`.
- Soft slate borders, blue primary buttons, 12–16px radii.

**C. Override layer.** `.nex-app` remaps B’s Tailwind classes to A with `!important` (`globals.css:45-111`). Profile and website still *author* B; the shell paints A on top. That is why those screens feel half-migrated.

Spacing is ad hoc Tailwind (`px-5`, `p-5`, `gap-4`). No spacing scale in tokens. Icons: Lucide.

Shared primitives that actually exist: `.nx-button`, `.nx-card`, `.nx-chip`, `.nx-pill-nav`, `.nx-sidebar-active`. There is no shared `Button`, `Input`, `Dialog`, or `Toast` component. Editors copy class strings.

Resume print styles: `.resume-document` and four template modifiers (`globals.css:114-154`). Extra `.template-*` rules (`:67-80`) are unused by the four live layouts.

## Screen critique

### Landing (`src/app/page.tsx`)

Strongest screen. Clear headline, product story, profile → resume → site. Issues: nav links disappear below `md` with no menu (`:18`); primary CTA skips auth and opens `/dashboard` (`:23`); `whitespace-nowrap` on the H1 and tagline (`:30-31`) will clip on small screens; hero persona (Alex Kim) does not match the workspace demo (Alex Morgan); no sign-in, pricing, or footer links beyond copyright.

### Auth (`login`, `signup`)

Still language B. Fine as forms: labels, errors, disabled state when Supabase is missing. Visual break from the landing page. No password reset. Signup has no Google button. Production currently shows the unconfigured banner.

### Dashboard shell (`dashboard-shell.tsx`)

Desktop sidebar is clear. Mobile uses a horizontal primary nav plus a `<details>` menu for Templates, Assistant, Settings, Help. No user identity, no sign-in, no sign-out in the chrome. Locked items are visible but not links. Focus styles exist globally (`globals.css:21`).

### Dashboard home (`dashboard/page.tsx`)

Profile-first checklist is the right onboarding. Locked resume/website cards communicate the gate. Greeting falls back to demo “Alex Morgan” when no account profile loads.

### Profile editor (`profile-editor.tsx`)

Complete field set for a first version. Long single page, weak grouping on mobile. Language B under the shell remap. Completeness meter can read 100% on demo defaults. Privacy card still says “Privacy controls · Planned” (`:288`). Dates are free text. Save is explicit, which is good.

### Resume manager and print

Studio chrome is language A. Cards pack too many 10px actions (`resume-manager.tsx:417`). Preview modal is a grey-bar thumbnail unless a `document` exists. Demo-created resumes often have no document. Print view is a readable A4-like article; “Download PDF” is the browser print dialog. Executive layout becomes two columns above 640px (`globals.css:142-154`).

### Templates (`template-gallery.tsx`)

Four layouts, one category. Previews are generic grey skeletons, not the real template. Language B. “Use this template” correctly deep-links to `/dashboard/resumes?template=`.

### Website builder (`website-builder.tsx`)

Onboarding (pick a style) is clear. Editor is language B. Preview does not render profile-linked sections the public page will show. Publish controls are honest about account requirements. Premium upsell is non-functional.

### Assistant (`dashboard/assistant/page.tsx`)

Honest prototype banner. Skill chips are limited to 15 hardcoded skills. Result panel is empty until Analyze. Language B. Useful as a matching toy, not as a career assistant.

### Public portfolio and resume (`/p/[slug]`, `/r/[slug]`)

Readable, quiet, print-friendly resume. Portfolio is a single column with accent color only. No avatar, no project media, no owner nav, generic “Made with Nexfolio”. Both 404 without Supabase. No per-page metadata.

### Help and settings

Help is three links plus a demo note. Settings is sign-out or local reset. No account profile, email, or danger zone.

## Accessibility and mobile

- Global `:focus-visible` outline is present.
- Landing: no mobile nav; nowrap headlines; hero cards are large tap targets.
- Dashboard: mobile primary nav exists; secondary destinations hide in `<details>`.
- Dialogs: no focus trap, no `Escape` documented.
- Type: widespread 10–11px labels.
- Motion: reduced-motion query exists.
- Contrast: pink `#e85e9e` on cream and muted `#8a5d8f` labels need a measured check.
- Public resume executive grid collapses at 640px.
- No skip link. `lang="en"` is set.

## Target direction

Keep the cream/ink/pink brand. Drop the navy SaaS skin. Editors should look like the landing page, with quieter density so forms stay readable.

### Principles

1. One career object, three outputs: profile, resume, site. The UI should always show which object is being edited.
2. Private by default. Publish is a deliberate, reversible action with a visible public URL.
3. Demo is a sandbox. Account mode must look and behave like a product, including sign-in in the chrome.
4. Print and public pages stay typographically serious. Marketing can stay loud; documents cannot.
5. AI never invents history. Suggestions are edits the user accepts.
6. Mobile is a first-class editor, not a stacked desktop.

### Token spec

```
color.ink        #171717
color.paper      #FBF7EE
color.surface    #FFFDF8
color.muted      #625D55
color.line       #171717
color.accent     #F47BB5
color.accent-2   #8CC9F5
color.highlight  #F7D96B
color.success    #2F6B38
color.danger     #9B2C2C
color.focus      #7BBCF0

font.sans        "Source Sans 3", "Segoe UI", sans-serif   /* replace Arial */
font.display     "Fraunces", "Iowan Old Style", serif     /* marketing + page titles */
font.resume      "Source Serif 4", Georgia, serif         /* documents only */

radius.sm 10px   radius.md 16px   radius.lg 22px   radius.pill 999px
shadow.hard      3px 3px 0 #171717
space            4 8 12 16 24 32 48 64
text.min         12px body labels; 16px inputs on mobile
```

Put these in Tailwind `theme.extend` and stop using `!important` remaps.

### Component spec

| Component | Spec |
| --- | --- |
| Button | Primary pink pill, secondary surface pill, danger text. Min height 40px. Loading and disabled states. |
| Input / Textarea / Select | 1.5px ink border, 12px radius, 16px font on small screens, visible label, error text. |
| Card | Surface, 2px ink, `shadow.hard`. No second card language. |
| Dialog | Focus trap, Escape, labelled title, restore focus. |
| Toast / inline status | `role="status"` or `role="alert"`. |
| Empty / locked | One primary action. Locked nav items explain the gate. |
| Resume document | Shared renderer for editor preview, print, and `/r/[slug]`. |
| Portfolio document | Shared renderer for editor preview and `/p/[slug]`. |

### Screen targets

- Landing: mobile menu, Sign in, Start free. Headline wraps.
- Auth: same brand as landing. Password reset. Google on signup if enabled.
- Shell: account chip, sign-in or sign-out, mobile access to every destination.
- Profile: section stepper on mobile, chip inputs for skills, date fields that allow “Present”.
- Resumes: live document preview, fewer inline actions, overflow menu.
- Website: split editor/preview on desktop; preview uses the public renderer.
- Public pages: owner name in title, optional Nexfolio footer, contact only if opted in.

Frontend work after this doc should replace language B screen by screen, starting with auth and the profile editor.
