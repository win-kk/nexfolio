# Product specification — Nexfolio V2

## 1. Vision
Nexfolio is a personal career workspace that turns a person's real experience into career outcomes: resumes, cover letters, portfolios, applications, and interview preparation.

**Promise:** Build your professional identity once. Adapt it confidently for every opportunity.

Nexfolio is not only for job seekers. It serves people at different career stages and people whose work does not fit a traditional employment history.

## 2. Audience and inclusive onboarding
Support these career modes without forcing users into a narrow persona:

| Career mode | Typical needs |
| --- | --- |
| Student / first opportunity | Education, coursework, projects, clubs, volunteering, skills, first resume |
| Early-career professional | Experience, measurable impact, internships, tailored applications |
| Experienced professional | Multiple role-specific resumes, achievements, leadership, career history |
| Freelancer / consultant | Services, clients, selected work, case studies, testimonials |
| Founder / creator | Products, ventures, publications, talks, community impact |
| Career changer / returning worker | Transferable skills, learning, projects, career gaps handled respectfully |

Onboarding asks what the person wants to accomplish now, not what status label they identify with. Profile sections are optional and can be reordered or hidden.

## 3. Product pillars

### A. Career profile — source of truth
A private structured profile supports:
- Personal details, headline, about / summary.
- Work experience, including current roles and career breaks.
- Education, courses, certifications, and licences.
- Skills with proficiency and evidence links.
- Projects, products, case studies, publications, talks, awards.
- Volunteering, leadership, communities, extracurricular work.
- Languages, links, references, and optional media.
- Custom sections for non-standard career histories.

Requirements: reliable saves and visible status; add/edit/reorder/hide/delete; optional fields; incomplete profiles; import/export; private by default.

### B. Resume studio
- Create multiple resumes from the master profile.
- Select target role, seniority, industry, and job description.
- Choose a template and reorder/include/exclude sections.
- Tailor summary and bullets with AI suggestions grounded in saved facts.
- Show before/after diffs and accept/reject each suggestion.
- Save independent snapshots; master-profile edits must not silently rewrite application resumes.
- Duplicate, rename, archive, delete, preview, print, and export.
- ATS-conscious layouts: clear headings, selectable text, single-column options, consistent dates, no critical information conveyed only by graphics.
- PDF export is required. DOCX is a later milestone unless implemented as a true document export.

### C. Cover letter studio
- Create from a selected resume/profile and job description.
- Capture employer, role, hiring contact (optional), and tone.
- Generate an evidence-grounded draft.
- Show source profile evidence where practical.
- Never invent relationships, motivation, company facts, achievements, or metrics.
- Edit, save versions, duplicate, export/print, and link a letter to an application.
- User reviews before download or sending. No automatic sending in V2.

### D. Opportunity and application tracker
A lightweight pipeline, not a social network or job-board clone.
- Add manually or from pasted job description / URL metadata when available.
- Store company, role, location/remote status, source URL, salary (optional), description, deadline, and notes.
- Pipeline: Saved → Preparing → Applied → Interviewing → Offer → Rejected / Withdrawn.
- Track applied date, next action, reminders, contacts, and linked resume/cover letter.
- Board and table views; filter and search; activity history.
- Show upcoming actions and overdue follow-ups.
- No scraping that violates source terms. Do not promise automatic job discovery in the first release.

### E. Public portfolio
- One public site generated from selected profile content.
- User controls each public section and contact field independently.
- Themes have genuine layout differences, not only accent colour changes.
- Project cards support images, role, context, process, outcomes, and links.
- Preview exactly matches the published renderer.
- Responsive navigation and readable typography.
- Custom slug; custom domains later.
- SEO metadata, Open Graph, sitemap, canonical URL, and correct 404 for unpublished pages.
- Privacy-conscious aggregated analytics; no third-party tracking by default.

### F. Career AI
Workflow-specific AI, not a generic chatbot pretending to know the user's career:
- Job description analysis: requirements, matched evidence, gaps, questions.
- Resume tailoring with diffs.
- Cover letter drafting.
- Bullet improvement without manufacturing numbers.
- Interview preparation based on the job description and real experience.
- Career direction exploration framed as hypotheses, not authoritative assessments.

Every response separates evidence from the profile, suggested framing/inference, and missing information/questions.

## 4. Core journeys

### First-time user
1. Understand the product and try a labelled demo or create an account.
2. Choose a current goal (first role, new role, freelance, showcase work, explore).
3. Add/import a minimum profile.
4. See actionable completion hints, not a judgement score.
5. Create a resume or portfolio.

### Apply to a job
1. Add an opportunity and paste its job description.
2. Map requirements to real profile evidence.
3. Create a tailored resume from the master profile.
4. Review AI diffs and accept only accurate changes.
5. Create a cover letter.
6. Attach both assets to the application.
7. Track pipeline status and schedule a follow-up.

### Publish a portfolio
1. Select public sections and contact fields.
2. Choose a theme and preview.
3. Confirm a disclosure summary.
4. Publish only after account data has loaded and saved.
5. Verify the public URL signed out.
6. Edit or unpublish; unpublish returns HTTP 404.

### Career changer
Add previous experience, learning, projects, and transferable skills; compare them with a target role; build a targeted resume without erasing original history.

## 5. Information architecture

Public: Home, Product / How it works, Templates / examples, Demo, Sign in, Create account.

Workspace: Overview, My profile, Resumes, Cover letters, Opportunities, Portfolio, Career AI, Settings / privacy / export.

Use clear labels. Do not hide core workflows inside an overloaded mobile “More” menu.

## 6. Dashboard overview
Answer: “What should I do next?”
- Welcome and editable current goal.
- Profile progress as actionable missing information, never a quality score.
- Quick actions: add experience/project, create resume, add opportunity, build portfolio.
- Pipeline summary and next actions.
- Recent documents and profile edits.
- Portfolio publication status.
- AI availability only when accurately reported.

Empty states teach the next action and include a real CTA.

## 7. Non-goals
- Recruiter marketplace or public searchable candidate database.
- Social feed, likes, followers, or gamification.
- Automated job applications or automatic email sending.
- AI-generated fake work history.
- Team workspaces and employer ATS.
- Native mobile apps.
- Paid plans before the free core is stable and a premium value proposition exists.

## 8. Success metrics
First profile saved; first resume created/exported; first opportunity tracked; first cover letter linked; portfolio published with explicit disclosure; repeat profile-to-resume use; AI acceptance/correction rate; follow-up completion; 7/30-day retention.

Never present an AI match percentage as hiring probability or candidate quality.
