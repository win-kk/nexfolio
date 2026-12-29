# Nexfolio design

Nexfolio uses three visual tiers. Marketing can stay loud. The workspace stays calm. Public pages stay recruiter-neutral.

## Tiers

### Tier 1 — Marketing

Surfaces: `/`, `/login`, `/signup`, `/forgot-password`, `/update-password`.

Bold editorial brand. Serif display type, cream paper, pink accent, 2px ink borders, hard offset shadows, pill CTAs.

### Tier 2 — In-app workspace

Surfaces: `/dashboard`, profile editor, resumes, website builder, templates, settings, help. The assistant page is owned separately and is not restyled here.

Calm, precise, closer to Linear / Read.cv / Notion. 1px warm hairline borders, no hard offset shadows, more whitespace, neutral surfaces. Pink is reserved for the primary action and focus. Pastel fills appear only as small status chips. Serif is used only for page titles. UI text is sans and at least 13px.

### Tier 3 — Public documents

Surfaces: `/p/[slug]`, `/r/[slug]`.

What recruiters see. Neutral and refined, not Nexfolio-branded. Portfolio themes: Minimal serif, Modern sans, Dark. Optional tiny “Made with Nexfolio” footer. Project cards render an optional image from `image_url` or uploaded `image_path`. A profile `avatar_path` shows when present. Empty media slots stay hidden.

## Tokens

Shared brand colors still live in `tailwind.config.ts`. Each tier uses a subset.

### Marketing

```
color.ink        #171717
color.paper      #FBF7EE
color.surface    #FFFDF8
color.muted      #625D55
color.line       #171717
color.accent     #F47BB5
color.accent-2   #8CC9F5
color.highlight  #F7D96B
color.focus      #7BBCF0

font.display     Fraunces
font.sans        Source Sans 3
radius           16–22px cards, pill buttons
border           2px ink
shadow           3px 3px 0 #171717
```

### Workspace

```
color.ink        #171717
color.canvas     #F7F5F1
color.surface    #FFFFFF
color.muted      #625D55
color.hairline   #E6E2D8
color.accent     #F47BB5   /* primary action and focus only */
color.success    #2F6B38
color.danger     #9B2C2C

font.sans        Source Sans 3   /* UI */
font.display     Fraunces        /* page titles only */
radius           10–12px
border           1px hairline
shadow           none on cards; overlay 0 8px 24px rgba(23,23,23,.08)
text.min         13px
```

Workspace primitives read `UiTierProvider tier="app"` from the dashboard shell. Marketing pages keep the default marketing primitives.

### Public

```
minimal   warm paper #F7F4EE, Source Serif 4, hairline #E4D8C8
modern    white, Source Sans 3, hairline #E6E2D8
dark      #141414 page, #F4F1EA type, hairline #2C2C2C
footer    12px muted “Made with Nexfolio”, optional
```

Legacy theme ids (`ink`, `studio`, `editorial`, `navy`, `blue`, `forest`, `plum`) map onto these three themes.

## Components

| Component | Marketing | Workspace |
| --- | --- | --- |
| Button | Pink pill, 2px ink, hard shadow | Pink fill for primary only; hairline secondary; 10px radius; no hard shadow |
| Input / Textarea / Select | 1.5px ink, 16px radius | 1px hairline, 10px radius, 16px font on small screens |
| Card | Surface, 2px ink, hard shadow; pastel tones allowed | White, 1px hairline, no pastel full-card fills |
| Badge | Ink outline, saturated fill | Small status chip, hairline, muted pastel |
| Dialog | 2px ink, hard shadow | Hairline, soft overlay shadow, sans title |
| Resume document | Shared renderer for preview, print, `/r/[slug]` | Same renderer |
| Portfolio document | Shared renderer for editor preview and `/p/[slug]` | Same renderer |

## Screen notes

- Landing and auth keep the editorial brand, mobile menu, wrapping headlines, and password reset.
- Dashboard shell uses hairline chrome, quiet nav, Demo/Account badge, and Sign in or Sign out.
- Dashboard home uses neutral cards. Locked and open states are small chips.
- Profile editor: chip skills, mobile section nav, date hints. Date parsing is unchanged.
- Resumes: live `ResumeDocument` preview, action menu, focus-trapped Dialog, public contact opt-in default off.
- Website builder preview uses `PortfolioDocument` and the three public themes.
- Public resume contact appears only when opted in.
- Skip link is in the root layout. `.nex-app` `!important` remaps are gone.

## Accessibility

- Global `:focus-visible` outline. Workspace focus uses the pink accent.
- Shared `Dialog` traps focus, closes on Escape, and restores focus.
- Labels are 13px or larger in the workspace.
- Reduced-motion query is present.
- Public resume executive grid collapses at 640px.
