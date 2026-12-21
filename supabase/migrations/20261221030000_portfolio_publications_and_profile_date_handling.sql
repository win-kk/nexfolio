-- Portfolio drafts and public snapshots live in website_publications.
alter table public.website_publications
  add column if not exists theme text not null default 'navy',
  add column if not exists draft_content jsonb not null default '{}'::jsonb;
create unique index if not exists website_publications_user_id_unique on public.website_publications(user_id);
create unique index if not exists website_publications_slug_unique on public.website_publications(slug);
drop policy if exists "Public can read published website snapshots" on public.website_publications;
create policy "Public can read published website snapshots"
  on public.website_publications for select to anon, authenticated
  using (visibility = 'public' and published_snapshot is not null and slug is not null);
grant select on public.website_publications to anon;
grant select, insert, update, delete on public.website_publications to authenticated;

-- Accept the editor's MM/YYYY and YYYY values as well as ISO dates.
create or replace function public.nexfolio_parse_date(p_value text)
returns date
language sql
immutable
set search_path = ''
as $$
  select case
    when p_value is null or btrim(p_value) = '' then null
    when p_value ~ '^[0-9]{2}/[0-9]{4}$' then to_date(p_value, 'MM/YYYY')
    when p_value ~ '^[0-9]{4}$' then to_date(p_value || '-01-01', 'YYYY-MM-DD')
    else p_value::date
  end
$$;
revoke all on function public.nexfolio_parse_date(text) from public, anon, authenticated;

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
declare v_user_id uuid := auth.uid();
begin
  if v_user_id is null then raise exception 'Authentication required' using errcode = '28000'; end if;
  if jsonb_typeof(coalesce(p_profile, '{}'::jsonb)) <> 'object'
     or jsonb_typeof(coalesce(p_experiences, '[]'::jsonb)) <> 'array'
     or jsonb_typeof(coalesce(p_educations, '[]'::jsonb)) <> 'array'
     or jsonb_typeof(coalesce(p_projects, '[]'::jsonb)) <> 'array' then
    raise exception 'Invalid profile payload' using errcode = '22023';
  end if;
  insert into public.profiles(id,first_name,last_name,headline,contact_email,email,location,website_url,summary,skills,certifications,languages,social_links,projects_text,updated_at)
  values(v_user_id,nullif(p_profile->>'first_name',''),nullif(p_profile->>'last_name',''),nullif(p_profile->>'headline',''),
    nullif(p_profile->>'email',''),nullif(p_profile->>'email',''),nullif(p_profile->>'location',''),nullif(p_profile->>'website_url',''),
    nullif(p_profile->>'summary',''),array(select jsonb_array_elements_text(coalesce(p_profile->'skills','[]'::jsonb))),
    array(select jsonb_array_elements_text(coalesce(p_profile->'certifications','[]'::jsonb))),
    array(select jsonb_array_elements_text(coalesce(p_profile->'languages','[]'::jsonb))),
    array(select jsonb_array_elements_text(coalesce(p_profile->'social_links','[]'::jsonb))),nullif(p_profile->>'projects_text',''),now())
  on conflict(id) do update set first_name=excluded.first_name,last_name=excluded.last_name,headline=excluded.headline,
    contact_email=excluded.contact_email,email=excluded.email,location=excluded.location,website_url=excluded.website_url,
    summary=excluded.summary,skills=excluded.skills,certifications=excluded.certifications,languages=excluded.languages,
    social_links=excluded.social_links,projects_text=excluded.projects_text,updated_at=now();
  delete from public.experiences where user_id=v_user_id;
  insert into public.experiences(user_id,job_title,role,company_name,company,location,start_date,end_date,description,sort_order)
  select v_user_id,coalesce(x->>'role',''),coalesce(x->>'role',''),coalesce(x->>'company',''),coalesce(x->>'company',''),
    nullif(x->>'location',''),public.nexfolio_parse_date(x->>'start_date'),public.nexfolio_parse_date(x->>'end_date'),
    nullif(x->>'description',''),coalesce((x->>'sort_order')::integer,ordinality::integer-1)
  from jsonb_array_elements(coalesce(p_experiences,'[]'::jsonb)) with ordinality t(x,ordinality)
  where coalesce(x->>'role','')<>'' or coalesce(x->>'company','')<>'';
  delete from public.educations where user_id=v_user_id;
  insert into public.educations(user_id,institution,school,degree,field_of_study,field,start_date,end_date,sort_order)
  select v_user_id,coalesce(x->>'school',''),coalesce(x->>'school',''),nullif(x->>'degree',''),nullif(x->>'field',''),nullif(x->>'field',''),
    public.nexfolio_parse_date(x->>'start_date'),public.nexfolio_parse_date(x->>'end_date'),coalesce((x->>'sort_order')::integer,ordinality::integer-1)
  from jsonb_array_elements(coalesce(p_educations,'[]'::jsonb)) with ordinality t(x,ordinality)
  where coalesce(x->>'school','')<>'' or coalesce(x->>'degree','')<>'';
  delete from public.projects where user_id=v_user_id;
  insert into public.projects(user_id,title,description,project_url,technologies,sort_order)
  select v_user_id,coalesce(x->>'title',''),nullif(x->>'description',''),nullif(x->>'project_url',''),
    array(select jsonb_array_elements_text(coalesce(x->'technologies','[]'::jsonb))),coalesce((x->>'sort_order')::integer,ordinality::integer-1)
  from jsonb_array_elements(coalesce(p_projects,'[]'::jsonb)) with ordinality t(x,ordinality)
  where coalesce(x->>'title','')<>'';
  delete from public.skills where user_id=v_user_id;
  insert into public.skills(user_id,name,sort_order)
  select v_user_id,skill,ordinality::integer-1
  from unnest(array(select jsonb_array_elements_text(coalesce(p_profile->'skills','[]'::jsonb)))) with ordinality t(skill,ordinality);
end;
$$;
revoke all on function public.save_master_profile(jsonb,jsonb,jsonb,jsonb) from public,anon;
grant execute on function public.save_master_profile(jsonb,jsonb,jsonb,jsonb) to authenticated;
