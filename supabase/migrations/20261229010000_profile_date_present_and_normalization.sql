-- Accept Present and keep MM/YYYY, YYYY, and ISO dates working in save_master_profile.
-- Applied migrations stay unchanged; this replaces the parser and save function.

create or replace function public.nexfolio_parse_date(p_value text)
returns date
language plpgsql
immutable
set search_path = ''
as $$
declare
  v text := btrim(coalesce(p_value, ''));
begin
  if v = '' or lower(v) in ('present', 'current') then
    return null;
  end if;
  if v ~ '^[0-9]{2}/[0-9]{4}$' then
    return to_date(v, 'MM/YYYY');
  end if;
  if v ~ '^[0-9]{4}$' then
    return to_date(v || '-01-01', 'YYYY-MM-DD');
  end if;
  if v ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then
    return v::date;
  end if;
  return v::date;
end;
$$;

revoke all on function public.nexfolio_parse_date(text) from public, anon;
grant execute on function public.nexfolio_parse_date(text) to authenticated;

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
  insert into public.experiences(user_id,job_title,role,company_name,company,location,start_date,end_date,is_current,description,sort_order)
  select v_user_id,coalesce(x->>'role',''),coalesce(x->>'role',''),coalesce(x->>'company',''),coalesce(x->>'company',''),
    nullif(x->>'location',''),public.nexfolio_parse_date(x->>'start_date'),public.nexfolio_parse_date(x->>'end_date'),
    lower(btrim(coalesce(x->>'end_date',''))) in ('present','current'),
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
