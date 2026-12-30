# Nexfolio design v2 — Refined Editorial

Nexfolio uses one visual identity across marketing, the signed-in workspace, and public documents. Paper, ink, hairline rules, and a single terracotta accent replace the earlier three-tier system (cream/hot-pink marketing, calm workspace, recruiter-neutral public pages).

v1.0.0 on `release/v1` is the previous snapshot.

## Direction

Three directions were explored: a louder marketing refresh, a denser product UI, and Refined Editorial. Editorial won because it is memorable without looking unserious: a masthead, roman-numeral chapters, figure captions, and printed-page whitespace read as a career publication rather than a generic SaaS shell.

## Tokens

Shared tokens live in `tailwind.config.ts` and `:root` CSS variables. Fonts load through `next/font`: Instrument Serif (display), Inter (UI), JetBrains Mono (folios and small labels).

```
color.paper        #F4EFE6   page
color.paper-2      #EBE4D7   bands, chips, plate offset
color.surface      #FBF8F2   cards, sheets
color.ink          #1B1916   text, strong rules
color.ink-2        #45403A   secondary text
color.muted        #6B645C   tertiary text (darkened from mockup #756E64 for AA)
color.rule         #D9D1C3   hairlines
color.rule-strong  #1B1916   editorial ink rules
color.accent       #B4502F   terracotta fills, large italic emphasis
color.accent-ink   #8E3D22   terracotta text and focus
color.accent-tint  #F3E2D8   terracotta wash
color.success      #3F6B45
color.danger       #9B2C2C

font.display       Instrument Serif 400 + italic
font.sans          Inter 400/500/600
font.mono          JetBrains Mono 400/500
radius             4px cards, pill buttons
border             1px hairline; 1px ink on plates
shadow             none on cards; plate offset 10px 10px 0 paper-2
```

## Type scale

| Role | Face | Size |
| --- | --- | --- |
| Landing display | Instrument Serif | clamp(3.5rem, 8vw, 7rem), leading 0.92 |
| Page title | Instrument Serif | 2.5–3.4rem |
| Section title | Instrument Serif | 1.75–2.9rem |
| Body / UI | Inter | 15px / 1.5 |
| Folio / label | JetBrains Mono | 11px, 0.14em tracking, uppercase |
| Caption | Instrument Serif italic | 16px |

Display type stays regular weight. Italic is reserved for emphasis, captions, and roman-numeral markers.

## Surfaces

- Marketing: `/`, `/login`, `/signup`, `/forgot-password`, `/update-password`, error, 404, OG image.
- Workspace: `/dashboard` and every editor, including assistant, templates, settings, dialogs, toasts, empty states.
- Public: `/p/[slug]`, `/r/[slug]`.

The workspace still mounts `UiTierProvider tier="app"` so primitives can keep slightly quieter chrome (ink primary buttons, 4px cards). Marketing primary actions use terracotta.

## Dark-ink sections

Landing uses one full-bleed ink band (`#1B1916`) for the “Everything starts with your profile” fold. Type on that band is paper `#F4EFE6`, secondary `#C9C1B4`, folios `#A39B8E`, and italic emphasis `#E08A66`. Those pairs meet WCAG AA. Do not place muted `#6B645C` or accent `#B4502F` on ink.

The Dark ink public theme uses the same ink page with paper type.

## Components

| Component | Treatment |
| --- | --- |
| Button | Pill. Marketing primary: terracotta fill, surface text. Workspace primary: ink fill, paper text. Secondary: 1px ink outline. Ghost: ink-2. No hard offset shadow. |
| Input / Textarea / Select | 1px hairline, 4px radius, 16px font, surface fill |
| Card | Surface, 1px hairline, 4px radius, no pastel full-card fills |
| Badge | Hairline chip, paper-2 or accent-tint |
| Dialog | Surface, 1px hairline, serif title, overlay `rgba(27,25,22,.4)` |
| Resume document | Shared renderer for preview, print, `/r/[slug]` |
| Portfolio document | Shared renderer for editor preview and `/p/[slug]` |

Public portfolio themes:

```
editorial   paper, Instrument Serif, terracotta italic, hairline rules   (default)
modern      paper/surface, Inter, hairline rules
dark        ink page, paper type, terracotta italic
footer      12px muted “Made with Nexfolio”
```

Legacy theme ids map into this family: `minimal`, `editorial`, `forest` → Editorial; `ink`, `studio`, `navy`, `blue` → Modern; `plum` → Dark.

## Do / don’t

Do:
- Use 1px rules, generous whitespace, roman-numeral section markers, and figure captions.
- Keep terracotta for primary marketing actions, italic headline emphasis, and focus.
- Use accent-ink `#8E3D22` whenever terracotta is body or label text.
- Keep skip links, dialog focus traps, and `data-testid` hooks.

Don’t:
- Reintroduce hot pink, hard offset shadows, 2px ink borders, or pastel marketing cards.
- Use terracotta `#B4502F` for small text on paper (4.44:1).
- Use mockup muted `#756E64` for small text on paper (4.40:1).
- Invent a second accent.

## Accessibility

- Ink on paper is 15.3:1. Ink-2 on paper is 9.0:1.
- Muted `#6B645C` on paper is 5.1:1; on surface 5.5:1.
- Accent-ink `#8E3D22` on paper is 6.5:1. Surface text on terracotta is 4.8:1.
- Accent `#B4502F` on paper is 4.44:1, so it is limited to large italic display type (AA large-text threshold 3:1) and non-text fills.
- Focus outline is accent-ink, 2px, 3px offset.
- Shared `Dialog` traps focus, closes on Escape, and restores focus.
- Labels stay 13px or larger in the workspace.
- Reduced-motion query is present.
- Public resume executive grid collapses at 640px.
- Placeholder text uses muted, not a lighter grey.

## Screen notes

- Landing keeps the masthead, mobile menu, wrapping headlines, and password reset.
- Dashboard shell uses hairline chrome, quiet nav, Demo/Account badge, and Sign in or Sign out.
- Profile editor: chip skills, mobile section nav, date hints. Date parsing is unchanged.
- Resumes: live `ResumeDocument` preview, action menu, focus-trapped Dialog, public contact opt-in default off.
- Website builder preview uses `PortfolioDocument` and the three public themes.
- Public resume contact appears only when opted in.
- Skip link is in the root layout.
