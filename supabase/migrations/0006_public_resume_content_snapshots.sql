-- Public resume links must never expose the private editor document.
-- Store a separate, section-filtered snapshot for anonymous readers.
alter table public.resumes
  add column if not exists public_content jsonb;

update public.resumes as resume
set public_content = jsonb_build_object(
  'sections', coalesce(resume.content->'sections', '[]'::jsonb),
  'profile', jsonb_build_object(
    'first_name', coalesce(resume.content #>> '{profile,first_name}', ''),
    'last_name', coalesce(resume.content #>> '{profile,last_name}', ''),
    'headline', coalesce(resume.content #>> '{profile,headline}', resume.content #>> '{profileSnapshot,headline}', ''),
    'email', coalesce(resume.content #>> '{profile,email}', ''),
    'location', coalesce(resume.content #>> '{profile,location}', ''),
    'website_url', coalesce(resume.content #>> '{profile,website_url}', ''),
    'summary', case when coalesce(resume.content->'sections','[]'::jsonb) ?| array['Professional summary','Profile']
      then coalesce(resume.content #>> '{profile,summary}', resume.content #>> '{profileSnapshot,summary}', '') else '' end,
    'skills', case when coalesce(resume.content->'sections','[]'::jsonb) ? 'Skills'
      then coalesce(resume.content #> '{profile,skills}', '[]'::jsonb) else '[]'::jsonb end
  ),
  'profileSnapshot', jsonb_build_object(
    'name', coalesce(resume.content #>> '{profileSnapshot,name}', ''),
    'headline', coalesce(resume.content #>> '{profileSnapshot,headline}', ''),
    'summary', case when coalesce(resume.content->'sections','[]'::jsonb) ?| array['Professional summary','Profile']
      then coalesce(resume.content #>> '{profileSnapshot,summary}', '') else '' end,
    'skills', case when coalesce(resume.content->'sections','[]'::jsonb) ? 'Skills'
      then coalesce(resume.content #>> '{profileSnapshot,skills}', '') else '' end
  ),
  'experiences', case when coalesce(resume.content->'sections','[]'::jsonb) ?| array['Experience','Work experience']
    then coalesce(resume.content->'experiences','[]'::jsonb) else '[]'::jsonb end,
  'education', case when coalesce(resume.content->'sections','[]'::jsonb) ? 'Education'
    then coalesce(resume.content->'education','[]'::jsonb) else '[]'::jsonb end,
  'projects', case when coalesce(resume.content->'sections','[]'::jsonb) ? 'Projects'
    then coalesce(resume.content->'projects','[]'::jsonb) else '[]'::jsonb end
)
where resume.is_public = true;

