# V2 acceptance criteria and QA

## Definition of done
- User story and acceptance criteria satisfied.
- Loading, empty, success, error, and retry states exist.
- Server-side validation and owner isolation/RLS tests exist.
- Keyboard, screen-reader labels, focus, contrast, and mobile behaviour checked.
- Unit/integration tests cover business rules.
- Playwright covers the main journey where practical.
- No regression in profile, resume, portfolio, auth, or demo.
- Docs updated.
- Exact test commands/results reported; never claim unrun tests passed.

## Critical privacy and correctness gates
1. New account never sees another user's data.
2. Public page includes only explicitly selected sections and fields.
3. Email, phone, address, private links hidden by default.
4. Publish disabled while loading, saving, stale, or invalid.
5. Publishing uses current account data, never demo fallback.
6. Unpublish removes public access and returns HTTP 404.
7. AI never fabricates career facts.
8. Failed save never shows success or silently discards edits.
9. Exported document matches approved preview content.
10. Demo data is labelled and cannot leak into account records.

## Responsive matrix
Test 320, 360, 375, 390, 430, 768, 1024, 1280, and 1440 CSS px. Check no body overflow; 44px controls; mobile table alternative; viewport-safe dialogs/menus; Thai wrapping; visible keyboard focus.

## End-to-end journeys

### First-time user
- Demo labelled; auth works when configured.
- New account contains no demo profile.
- Profile saves with only a few sections and survives refresh.
- Completion hints are helpful, not punitive.

### Resume
- Create, duplicate, rename.
- Reorder/hide sections.
- Tailor against a job description.
- Accept/reject individual suggestions.
- Refresh from profile with diff.
- Print/PDF matches preview.
- Public resume private unless published; contact opt-in.

### Cover letter
- Create from profile and opportunity.
- No unsupported AI claims.
- Edit, save, duplicate, export, link, delete/archive.

### Opportunity tracker
- Create, edit, archive, delete, move status.
- Board and table show same records.
- Search/filter work.
- Next action and due-date states accurate.
- Asset links resolve only for owned records.

### Portfolio
- Preview matches public renderer.
- Privacy controls work.
- Media access safe.
- Publish cannot run before load completes.
- Public URL works signed out.
- Unpublish returns 404.
- Metadata and sitemap reflect publication.

### AI
- Sparse and rich profile cases.
- Unsupported facts filtered.
- Provider failures clear and preserve input.
- Quotas clear.
- Demo responses labelled.
- Prompt injection in job descriptions cannot override rules.

## Non-functional gates
No serious/critical axe violations on core pages. No high/critical dependency vulnerabilities without documented acceptance. Build, typecheck, lint pass. Measure mobile performance. Public pages leak no private fields/internal columns. Export complete and machine-readable. Account deletion removes owned records and storage.
