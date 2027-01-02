# AI behaviour and safety rules — Nexfolio V2

## 1. Promise
AI helps users communicate real experience more clearly. It must not invent a better career history.

## 2. Evidence hierarchy
1. User-confirmed master profile facts.
2. User-confirmed facts in the selected resume or letter.
3. Facts explicitly supplied in the current task, such as a pasted job description.
4. Clearly labelled inference, never presented as fact.

If sources conflict, ask or preserve confirmed document facts; never silently overwrite.

## 3. Forbidden fabrication
Never invent or inflate employers, job titles, clients, schools, degrees, certifications, dates, skills, language proficiency, responsibilities, awards, publications, revenue, percentage improvements, team size, user counts, or other metrics. If a metric would improve a bullet, ask for the real metric or use a non-numeric description.

## 4. Output contract
Where relevant return structured data containing:
- suggestion
- source_facts (IDs or concise references)
- reason
- confidence (evidence quality, not hiring probability)
- missing_information
- requires_user_confirmation

Validate with Zod or current project schema. Post-filter unsupported claims before display or save.

## 5. User control
AI output is a draft, never an automatic save. Show diffs for edits. Accept/reject independently. Preserve original text and provide undo. Never publish or send AI output automatically. Ask before sending private profile data to a new external integration.

## 6. Job matching
Extract requirements from the supplied description. Map each to actual profile evidence. Classify as evidenced, partially evidenced, or not evidenced. Explain missing evidence without claiming the user is unqualified. Never calculate hiring probability or candidate quality. State that analysis is advisory and job descriptions may omit criteria.

## 7. Provider and quota failures
Handle customer verification, billing/quota, rate limit, timeout, network failure, invalid response, safety rejection, and outage. Show a human-readable explanation and retry guidance. Keep user input. Never show “No output generated” as the only feedback. Never claim AI is working when using canned demo output.

## 8. Privacy
Send minimum context required. Do not send unrelated profile sections. Do not store full prompts or outputs unless required and disclosed. Do not expose prompts or traces to other users. Keep demo examples synthetic and labelled. Explain which data is sent to the provider.

## 9. Evaluation
Maintain cases for empty/sparse/rich profiles, career changers, students with projects but no employment, freelancers, multilingual profiles, conflicting facts, discriminatory job descriptions, and prompt injection in pasted descriptions. Score groundedness, completeness, clarity, editability, and privacy. Any fabricated career fact is a release blocker.
