-- Backwards-compatible application alignment and atomic master-profile persistence.
-- All additions preserve the normalized schema while supporting the current UI contract.
alter table public.profiles
  add column if not exists email text,
  add column if not exists skills text[] not null default '{}',
  add column if not exists certifications text[] not null default '{}',
  add column if not exists languages text[] not null default '{}',
  add column if not exists social_links text[] not null default '{}',
  add column if not exists projects_text text;

update public.profiles set email = contact_email where email is null;
update public.profiles set contact_email = email where contact_email is null;

alter table public.experiences
  add column if not exists role text,
  add column if not exists company text;
update public.experiences set role = job_title where role is null;
update public.experiences set company = company_name where company is null;

alter table public.educations
  add column if not exists school text,
  add column if not exists field text;
update public.educations set school = institution where school is null;
update public.educations set field = field_of_study where field is null;

alter table public.projects
  add column if not exists technologies text[] not null default '{}';

alter table public.resumes
  add column if not exists template text not null default 'Professional',
  add column if not exists content jsonb not null default '{}'::jsonb,
  add column if not exists slug text,
  add column if not exists is_public boolean not null default false,
  add column if not exists public_content jsonb;

create unique index if not exists resumes_public_slug_unique on public.resumes(slug) where slug is not null;
create index if not exists resumes_public_lookup_idx on public.resumes(slug) where is_public = true;

-- Public snapshots are deliberately separate from private resume content.
drop policy if exists "Public can read published resume snapshots" on public.resumes;
create policy "Public can read published resume snapshots"
  on public.resumes for select to anon, authenticated
  using (is_public = true and slug is not null and public_content is not null);

-- Profile/experience/education/project rows remain owner-only.
create or replace function public.save_master_profile(
  p_profile jsonb,
  p_experiences jsonb default '[]'::jsonb,
  p_educations jsonb default '[]'::jsonb,
  p_projects jsonb default '[]'::jsonb
) returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;
  if jsonb_typeof(coalesce(p_profile, '{}'::jsonb)) <> 'object'
     or jsonb_typeof(coalesce(p_experiences, '[]'::jsonb)) <> 'array'
     or jsonb_typeof(coalesce(p_educations, '[]'::jsonb)) <> 'array'
     or jsonb_typeof(coalesce(p_projects, '[]'::jsonb)) <> 'array' then
    raise exception 'Invalid profile payload' using errcode = '22023';
  end if;

  insert into public.profiles (
    id, first_name, last_name, headline, contact_email, email, location, website_url, summary,
    skills, certifications, languages, social_links, projects_text, updated_at
  ) values (
    v_user_id,
    nullif(p_profile->>'first_name',''), nullif(p_profile->>'last_name',''),
    nullif(p_profile->>'headline',''), nullif(p_profile->>'email',''), nullif(p_profile->>'email',''),
    nullif(p_profile->>'location',''), nullif(p_profile->>'website_url',''), nullif(p_profile->>'summary',''),
    array(select jsonb_array_elements_text(coalesce(p_profile->'skills','[]'::jsonb))),
    array(select jsonb_array_elements_text(coalesce(p_profile->'certifications','[]'::jsonb))),
    array(select jsonb_array_elements_text(coalesce(p_profile->'languages','[]'::jsonb))),
    array(select jsonb_array_elements_text(coalesce(p_profile->'social_links','[]'::jsonb))),
    nullif(p_profile->>'projects_text',''), now()
  )
  on conflict (id) do update set
    first_name=excluded.first_name, last_name=excluded.last_name, headline=excluded.headline,
    contact_email=excluded.contact_email, email=excluded.email, location=excluded.location,
    website_url=excluded.website_url, summary=excluded.summary, skills=excluded.skills,
    certifications=excluded.certifications, languages=excluded.languages,
    social_links=excluded.social_links, projects_text=excluded.projects_text, updated_at=now();

  delete from public.experiences where user_id=v_user_id;
  insert into public.experiences(user_id, job_title, role, company_name, company, location, start_date, end_date, description, sort_order)
  select v_user_id, coalesce(x->>'role',''), coalesce(x->>'role',''),
    coalesce(x->>'company',''), coalesce(x->>'company',''), nullif(x->>'location',''),
    nullif(x->>'start_date','')::date, nullif(x->>'end_date','')::date,
    nullif(x->>'description',''), coalesce((x->>'sort_order')::integer, ordinality::integer-1)
  from jsonb_array_elements(coalesce(p_experiences,'[]'::jsonb)) with ordinality as t(x,ordinality)
  where coalesce(x->>'role','') <> '' or coalesce(x->>'company','') <> '';

  delete from public.educations where user_id=v_user_id;
  insert into public.educations(user_id, institution, school, degree, field_of_study, field, start_date, end_date, sort_order)
  select v_user_id, coalesce(x->>'school',''), coalesce(x->>'school',''),
    nullif(x->>'degree',''), nullif(x->>'field',''), nullif(x->>'field',''),
    nullif(x->>'start_date','')::date, nullif(x->>'end_date','')::date,
    coalesce((x->>'sort_order')::integer, ordinality::integer-1)
  from jsonb_array_elements(coalesce(p_educations,'[]'::jsonb)) with ordinality as t(x,ordinality)
  where coalesce(x->>'school','') <> '' or coalesce(x->>'degree','') <> '';

  delete from public.projects where user_id=v_user_id;
  insert into public.projects(user_id,title,description,project_url,technologies,sort_order)
  select v_user_id, coalesce(x->>'title',''), nullif(x->>'description',''),
    nullif(x->>'project_url',''),
    array(select jsonb_array_elements_text(coalesce(x->'technologies','[]'::jsonb))),
    coalesce((x->>'sort_order')::integer, ordinality::integer-1)
  from jsonb_array_elements(coalesce(p_projects,'[]'::jsonb)) with ordinality as t(x,ordinality)
  where coalesce(x->>'title','') <> '';

  delete from public.skills where user_id=v_user_id;
  insert into public.skills(user_id,name,sort_order)
  select v_user_id, skill, ordinality::integer-1
  from unnest(array(select jsonb_array_elements_text(coalesce(p_profile->'skills','[]'::jsonb)))) with ordinality as t(skill,ordinality);
end;
$$;

revoke all on function public.save_master_profile(jsonb,jsonb,jsonb,jsonb) from public, anon;
grant execute on function public.save_master_profile(jsonb,jsonb,jsonb,jsonb) to authenticated;

grant select, insert, update, delete on public.profiles, public.experiences, public.educations, public.projects, public.skills, public.resumes to authenticated;
grant select on public.resumes to anon;
