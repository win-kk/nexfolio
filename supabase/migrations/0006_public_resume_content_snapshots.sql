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
    then coalesce((
      select jsonb_agg(jsonb_build_object(
        'role', coalesce(item->>'role',''), 'company', coalesce(item->>'company',''),
        'location', coalesce(item->>'location',''), 'start_date', coalesce(item->>'start_date',''),
        'end_date', coalesce(item->>'end_date',''), 'description', coalesce(item->>'description','')
      ) order by ord)
      from jsonb_array_elements(case when jsonb_typeof(resume.content->'experiences')='array'
        then resume.content->'experiences' else '[]'::jsonb end) with ordinality as rows(item,ord)
    ), '[]'::jsonb) else '[]'::jsonb end,
  'education', case when coalesce(resume.content->'sections','[]'::jsonb) ? 'Education'
    then coalesce((
      select jsonb_agg(jsonb_build_object(
        'school', coalesce(item->>'school',''), 'degree', coalesce(item->>'degree',''),
        'field', coalesce(item->>'field',''), 'start_date', coalesce(item->>'start_date',''),
        'end_date', coalesce(item->>'end_date','')
      ) order by ord)
      from jsonb_array_elements(case when jsonb_typeof(resume.content->'education')='array'
        then resume.content->'education' else '[]'::jsonb end) with ordinality as rows(item,ord)
    ), '[]'::jsonb) else '[]'::jsonb end,
  'projects', case when coalesce(resume.content->'sections','[]'::jsonb) ? 'Projects'
    then coalesce((
      select jsonb_agg(jsonb_build_object(
        'title', coalesce(item->>'title',''), 'description', coalesce(item->>'description',''),
        'project_url', coalesce(item->>'project_url','')
      ) order by ord)
      from jsonb_array_elements(case when jsonb_typeof(resume.content->'projects')='array'
        then resume.content->'projects' else '[]'::jsonb end) with ordinality as rows(item,ord)
    ), '[]'::jsonb) else '[]'::jsonb end
)
where resume.is_public = true;


-- RLS controls rows, not columns. Anonymous readers must not be able to
-- query the private editor JSON directly through the REST API.
revoke select on table public.resumes from anon;
revoke select on table public.resumes from public;
grant select (name, target_role, template, public_content, updated_at, slug, is_public)
  on table public.resumes to anon;

-- Public pages use a cookie-free anon client. Authenticated users should only
-- read another person's published row through that public endpoint, not the
-- authenticated REST role (which can read private editor columns for its owner).
drop policy if exists "Public can view published resumes" on public.resumes;
create policy "Public can view published resumes" on public.resumes
  for select to anon using (is_public = true and slug is not null);

drop policy if exists "Public can view published websites" on public.websites;
create policy "Public can view published websites" on public.websites
  for select to anon using (is_public = true and slug is not null);

-- Apply the same least-privilege column access to public portfolios.
revoke select on table public.websites from anon;
revoke select on table public.websites from public;
grant select (title, theme, content, slug, is_public)
  on table public.websites to anon;
