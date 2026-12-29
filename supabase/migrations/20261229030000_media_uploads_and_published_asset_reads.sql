-- Avatar and project images live in the private career-assets bucket.
-- Owners can write their own folder. Anonymous readers can fetch an object
-- only when a published portfolio or resume snapshot references that path.

alter table public.projects
  add column if not exists image_path text;

grant select, insert, update, delete on public.media_assets to authenticated;
grant select, insert, update, delete on public.projects to authenticated;

update storage.buckets
set
  public = false,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
where id = 'career-assets';

create or replace function public.career_asset_is_published(p_name text)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1
    from public.website_publications wp
    where wp.visibility = 'public'
      and wp.published_snapshot is not null
      and (
        wp.published_snapshot->>'avatar_path' = p_name
        or exists (
          select 1
          from jsonb_array_elements(
            case
              when jsonb_typeof(wp.published_snapshot->'profileProjects') = 'array'
                then wp.published_snapshot->'profileProjects'
              else '[]'::jsonb
            end
          ) as proj
          where proj->>'image_path' = p_name
        )
        or exists (
          select 1
          from jsonb_array_elements(
            case
              when jsonb_typeof(wp.published_snapshot->'projects') = 'array'
                then wp.published_snapshot->'projects'
              else '[]'::jsonb
            end
          ) as proj
          where proj->>'image_path' = p_name
        )
      )
  )
  or exists (
    select 1
    from public.resumes r
    where r.is_public = true
      and r.public_content is not null
      and (
        r.public_content->>'avatar_path' = p_name
        or r.public_content #>> '{profile,avatar_path}' = p_name
        or exists (
          select 1
          from jsonb_array_elements(
            case
              when jsonb_typeof(r.public_content->'projects') = 'array'
                then r.public_content->'projects'
              else '[]'::jsonb
            end
          ) as proj
          where proj->>'image_path' = p_name
        )
      )
  );
$$;

revoke all on function public.career_asset_is_published(text) from public;
grant execute on function public.career_asset_is_published(text) to anon, authenticated;

drop policy if exists "Public can read published career assets" on storage.objects;
create policy "Public can read published career assets"
  on storage.objects
  for select
  to anon, authenticated
  using (
    bucket_id = 'career-assets'
    and public.career_asset_is_published(name)
  );

-- Keep project image paths across master-profile saves, which rewrite project rows.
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
  v_previous_projects jsonb;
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

  select coalesce(jsonb_agg(jsonb_build_object(
    'sort_order', sort_order,
    'title', title,
    'image_path', image_path
  )), '[]'::jsonb)
  into v_previous_projects
  from public.projects
  where user_id = v_user_id;

  delete from public.projects where user_id=v_user_id;
  insert into public.projects(user_id,title,description,project_url,technologies,sort_order,image_path)
  select v_user_id,coalesce(x->>'title',''),nullif(x->>'description',''),nullif(x->>'project_url',''),
    array(select jsonb_array_elements_text(coalesce(x->'technologies','[]'::jsonb))),
    coalesce((x->>'sort_order')::integer,ordinality::integer-1),
    coalesce(
      nullif(x->>'image_path',''),
      (
        select prev->>'image_path'
        from jsonb_array_elements(v_previous_projects) as prev
        where coalesce((prev->>'sort_order')::integer, -1) = coalesce((x->>'sort_order')::integer, ordinality::integer-1)
          and coalesce(prev->>'title','') = coalesce(x->>'title','')
        limit 1
      )
    )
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
    'avatar_path', coalesce(v_content->>'avatar_path', v_content #>> '{profile,avatar_path}', ''),
    'profile', jsonb_build_object(
      'first_name', coalesce(v_content #>> '{profile,first_name}', ''),
      'last_name', coalesce(v_content #>> '{profile,last_name}', ''),
      'headline', coalesce(v_content #>> '{profile,headline}', v_content #>> '{profileSnapshot,headline}', ''),
      'email', case when v_include_contact then coalesce(v_content #>> '{profile,email}', '') else '' end,
      'location', case when v_include_contact then coalesce(v_content #>> '{profile,location}', '') else '' end,
      'website_url', case when v_include_contact then coalesce(v_content #>> '{profile,website_url}', '') else '' end,
      'summary', case when v_sections ?| array['Professional summary', 'Profile']
        then coalesce(v_content #>> '{profile,summary}', v_content #>> '{profileSnapshot,summary}', '') else '' end,
      'skills', case when v_sections ? 'Skills' then coalesce(v_content #> '{profile,skills}', '[]'::jsonb) else '[]'::jsonb end,
      'avatar_path', coalesce(v_content #>> '{profile,avatar_path}', v_content->>'avatar_path', '')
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
          'project_url', coalesce(item->>'project_url', ''),
          'image_path', coalesce(item->>'image_path', '')
        ) order by ord)
        from jsonb_array_elements(case when jsonb_typeof(v_content->'projects') = 'array' then v_content->'projects' else '[]'::jsonb end)
          with ordinality as rows(item, ord)
      ), '[]'::jsonb) else '[]'::jsonb end
  );
end;
$$;

revoke all on function public.nexfolio_sanitize_resume_snapshot(jsonb) from public, anon, authenticated;

create or replace function public.nexfolio_enforce_resume_publication()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_avatar text;
begin
  if new.is_public = true and new.slug is not null then
    new.public_content := public.nexfolio_sanitize_resume_snapshot(coalesce(new.content, new.public_content, '{}'::jsonb));
    select avatar_path into v_avatar from public.profiles where id = new.user_id;
    if coalesce(v_avatar, '') <> '' then
      new.public_content := jsonb_set(new.public_content, '{avatar_path}', to_jsonb(v_avatar), true);
      new.public_content := jsonb_set(new.public_content, '{profile,avatar_path}', to_jsonb(v_avatar), true);
    end if;
  elsif new.is_public = false then
    new.public_content := null;
  end if;
  return new;
end;
$$;

revoke all on function public.nexfolio_enforce_resume_publication() from public, anon, authenticated;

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
    'website_url', case when enabled ? 'Contact' then coalesce(master.website_url, '') else '' end,
    'avatar_path', coalesce(master.avatar_path, '')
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
    'title', title, 'description', description, 'project_url', project_url, 'image_path', coalesce(image_path, '')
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
  next_content := jsonb_set(next_content, '{avatar_path}', to_jsonb(coalesce(master.avatar_path, '')), true);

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

revoke all on function public.sync_website_publication_from_master_profile() from public, anon, authenticated;
