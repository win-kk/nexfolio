-- Keep published portfolio snapshots aligned with the master profile, keep
-- anonymous clients off private columns, and sanitize public resume snapshots
-- so contact fields appear only after an explicit owner opt-in.

-- 1.9: anonymous readers may select published snapshot columns only.
revoke all on table public.website_publications from anon, public;
grant select (id, title, slug, visibility, theme, published_snapshot, published_at, created_at, updated_at)
  on table public.website_publications to anon;

revoke all on table public.resumes from anon, public;
grant select (id, name, target_role, template, slug, is_public, public_content, updated_at)
  on table public.resumes to anon;

grant select, insert, update, delete on public.website_publications to authenticated;
grant select, insert, update, delete on public.resumes to authenticated;

create or replace function public.nexfolio_resume_includes_contact(p_content jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce((p_content->>'includeContact')::boolean, false)
      or coalesce(p_content->'sections', '[]'::jsonb) ? 'Contact';
$$;

create or replace function public.nexfolio_sanitize_resume_snapshot(p_content jsonb)
returns jsonb
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_content jsonb := coalesce(p_content, '{}'::jsonb);
  v_sections jsonb := case when jsonb_typeof(v_content->'sections') = 'array' then v_content->'sections' else '[]'::jsonb end;
  v_include_contact boolean := public.nexfolio_resume_includes_contact(v_content);
begin
  return jsonb_build_object(
    'sections', v_sections,
    'includeContact', v_include_contact,
    'profile', jsonb_build_object(
      'first_name', coalesce(v_content #>> '{profile,first_name}', ''),
      'last_name', coalesce(v_content #>> '{profile,last_name}', ''),
      'headline', coalesce(v_content #>> '{profile,headline}', v_content #>> '{profileSnapshot,headline}', ''),
      'email', case when v_include_contact then coalesce(v_content #>> '{profile,email}', '') else '' end,
      'location', case when v_include_contact then coalesce(v_content #>> '{profile,location}', '') else '' end,
      'website_url', case when v_include_contact then coalesce(v_content #>> '{profile,website_url}', '') else '' end,
      'summary', case when v_sections ?| array['Professional summary', 'Profile']
        then coalesce(v_content #>> '{profile,summary}', v_content #>> '{profileSnapshot,summary}', '') else '' end,
      'skills', case when v_sections ? 'Skills' then coalesce(v_content #> '{profile,skills}', '[]'::jsonb) else '[]'::jsonb end
    ),
    'profileSnapshot', jsonb_build_object(
      'name', coalesce(v_content #>> '{profileSnapshot,name}', ''),
      'headline', coalesce(v_content #>> '{profileSnapshot,headline}', ''),
      'summary', case when v_sections ?| array['Professional summary', 'Profile']
        then coalesce(v_content #>> '{profileSnapshot,summary}', '') else '' end,
      'skills', case when v_sections ? 'Skills' then coalesce(v_content #>> '{profileSnapshot,skills}', '') else '' end
    ),
    'experiences', case when v_sections ?| array['Experience', 'Work experience']
      then coalesce((
        select jsonb_agg(jsonb_build_object(
          'role', coalesce(item->>'role', ''),
          'company', coalesce(item->>'company', ''),
          'location', coalesce(item->>'location', ''),
          'start_date', coalesce(item->>'start_date', ''),
          'end_date', coalesce(item->>'end_date', ''),
          'description', coalesce(item->>'description', '')
        ) order by ord)
        from jsonb_array_elements(case when jsonb_typeof(v_content->'experiences') = 'array' then v_content->'experiences' else '[]'::jsonb end)
          with ordinality as rows(item, ord)
      ), '[]'::jsonb) else '[]'::jsonb end,
    'education', case when v_sections ? 'Education'
      then coalesce((
        select jsonb_agg(jsonb_build_object(
          'school', coalesce(item->>'school', ''),
          'degree', coalesce(item->>'degree', ''),
          'field', coalesce(item->>'field', ''),
          'start_date', coalesce(item->>'start_date', ''),
          'end_date', coalesce(item->>'end_date', '')
        ) order by ord)
        from jsonb_array_elements(case when jsonb_typeof(v_content->'education') = 'array' then v_content->'education' else '[]'::jsonb end)
          with ordinality as rows(item, ord)
      ), '[]'::jsonb) else '[]'::jsonb end,
    'projects', case when v_sections ? 'Projects'
      then coalesce((
        select jsonb_agg(jsonb_build_object(
          'title', coalesce(item->>'title', ''),
          'description', coalesce(item->>'description', ''),
          'project_url', coalesce(item->>'project_url', '')
        ) order by ord)
        from jsonb_array_elements(case when jsonb_typeof(v_content->'projects') = 'array' then v_content->'projects' else '[]'::jsonb end)
          with ordinality as rows(item, ord)
      ), '[]'::jsonb) else '[]'::jsonb end
  );
end;
$$;

create or replace function public.nexfolio_enforce_resume_publication()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.is_public = true and new.slug is not null then
    new.public_content := public.nexfolio_sanitize_resume_snapshot(coalesce(new.content, new.public_content, '{}'::jsonb));
  elsif new.is_public = false then
    new.public_content := null;
  end if;
  return new;
end;
$$;

drop trigger if exists enforce_resume_publication on public.resumes;
create trigger enforce_resume_publication
before insert or update on public.resumes
for each row execute function public.nexfolio_enforce_resume_publication();

update public.resumes
set public_content = public.nexfolio_sanitize_resume_snapshot(coalesce(content, public_content, '{}'::jsonb))
where is_public = true;

revoke all on function public.nexfolio_resume_includes_contact(jsonb) from public, anon, authenticated;
revoke all on function public.nexfolio_sanitize_resume_snapshot(jsonb) from public, anon, authenticated;
revoke all on function public.nexfolio_enforce_resume_publication() from public, anon, authenticated;

-- Keep website_publications drafts and live snapshots aligned with the master profile.
create or replace function public.sync_website_publication_from_master_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  owner_id uuid;
  master public.profiles%rowtype;
  website_row public.website_publications%rowtype;
  draft jsonb;
  enabled jsonb;
  public_profile jsonb;
  public_experiences jsonb;
  public_education jsonb;
  public_projects jsonb;
  next_content jsonb;
  next_title text;
begin
  if tg_table_name = 'profiles' then
    owner_id := case when tg_op = 'DELETE' then old.id else new.id end;
  else
    owner_id := case when tg_op = 'DELETE' then old.user_id else new.user_id end;
  end if;

  select * into master from public.profiles where id = owner_id;
  if not found then
    if tg_op = 'DELETE' then return old; end if;
    return new;
  end if;

  select * into website_row from public.website_publications where user_id = owner_id;
  if not found then
    if tg_op = 'DELETE' then return old; end if;
    return new;
  end if;

  draft := coalesce(website_row.draft_content, '{}'::jsonb);
  enabled := case
    when jsonb_typeof(draft->'enabled') = 'array' then draft->'enabled'
    when jsonb_typeof(website_row.selected_sections) = 'array' then website_row.selected_sections
    else '[]'::jsonb
  end;

  public_profile := jsonb_build_object(
    'first_name', '',
    'last_name', '',
    'headline', '',
    'summary', case
      when coalesce(draft->>'aboutLinked', 'false') = 'true' and enabled ? 'About me'
        then coalesce(master.summary, '')
      else ''
    end,
    'skills', case when enabled ? 'Skills' then to_jsonb(coalesce(master.skills, '{}'::text[])) else '[]'::jsonb end,
    'certifications', case when enabled ? 'Certifications' then to_jsonb(coalesce(master.certifications, '{}'::text[])) else '[]'::jsonb end,
    'email', case when enabled ? 'Contact' then coalesce(master.email, '') else '' end,
    'website_url', case when enabled ? 'Contact' then coalesce(master.website_url, '') else '' end
  );

  select coalesce(jsonb_agg(jsonb_build_object(
    'role', role, 'company', company, 'location', location,
    'start_date', start_date, 'end_date', case when is_current then 'Present' else end_date::text end,
    'description', description
  ) order by sort_order, created_at), '[]'::jsonb)
  into public_experiences
  from public.experiences
  where user_id = owner_id and enabled ? 'Experience';

  select coalesce(jsonb_agg(jsonb_build_object(
    'school', school, 'degree', degree, 'field', field,
    'start_date', start_date, 'end_date', end_date, 'description', description
  ) order by sort_order, created_at), '[]'::jsonb)
  into public_education
  from public.educations
  where user_id = owner_id and enabled ? 'Education';

  select coalesce(jsonb_agg(jsonb_build_object(
    'title', title, 'description', description, 'project_url', project_url
  ) order by sort_order, created_at), '[]'::jsonb)
  into public_projects
  from public.projects
  where user_id = owner_id and enabled ? 'Selected projects';

  next_title := case
    when coalesce((draft->>'titleLinked')::boolean, false)
      then trim(concat_ws(' ', master.first_name, master.last_name))
    else website_row.title
  end;

  next_content := jsonb_set(draft, '{profile}', public_profile, true);
  next_content := jsonb_set(next_content, '{experiences}', public_experiences, true);
  next_content := jsonb_set(next_content, '{education}', public_education, true);
  next_content := jsonb_set(next_content, '{profileProjects}', public_projects, true);
  next_content := jsonb_set(next_content, '{enabled}', enabled, true);

  if coalesce((draft->>'titleLinked')::boolean, false) then
    next_content := jsonb_set(next_content, '{title}', to_jsonb(coalesce(next_title, '')), true);
  end if;
  if coalesce((draft->>'headlineLinked')::boolean, false) then
    next_content := jsonb_set(next_content, '{headline}', to_jsonb(coalesce(master.headline, '')), true);
  end if;
  if coalesce((draft->>'aboutLinked')::boolean, false) then
    next_content := jsonb_set(
      next_content,
      '{about}',
      to_jsonb(case when enabled ? 'About me' then coalesce(master.summary, '') else '' end),
      true
    );
  end if;

  update public.website_publications
  set title = coalesce(next_title, title),
      draft_content = next_content,
      published_snapshot = case
        when visibility = 'public' then next_content
        else published_snapshot
      end
  where user_id = owner_id;

  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

drop trigger if exists sync_website_publication_after_profile_change on public.profiles;
create trigger sync_website_publication_after_profile_change
after insert or update on public.profiles
for each row execute function public.sync_website_publication_from_master_profile();

drop trigger if exists sync_website_publication_after_experience_change on public.experiences;
create trigger sync_website_publication_after_experience_change
after insert or update or delete on public.experiences
for each row execute function public.sync_website_publication_from_master_profile();

drop trigger if exists sync_website_publication_after_education_change on public.educations;
create trigger sync_website_publication_after_education_change
after insert or update or delete on public.educations
for each row execute function public.sync_website_publication_from_master_profile();

drop trigger if exists sync_website_publication_after_project_change on public.projects;
create trigger sync_website_publication_after_project_change
after insert or update or delete on public.projects
for each row execute function public.sync_website_publication_from_master_profile();

revoke all on function public.sync_website_publication_from_master_profile() from public, anon, authenticated;
