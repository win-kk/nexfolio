-- Keep the one portfolio website synchronized whenever its master profile
-- or child career records change. Custom website copy, theme, section selection,
-- and custom projects are preserved.
create or replace function public.sync_website_from_master_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  owner_id uuid;
  master public.profiles%rowtype;
  website_row public.websites%rowtype;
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
    if tg_op = 'DELETE' then
      return old;
    end if;
    return new;
  end if;

  select * into website_row from public.websites where user_id = owner_id;
  if not found then
    if tg_op = 'DELETE' then
      return old;
    end if;
    return new;
  end if;

  public_profile := jsonb_build_object(
    -- The public renderer uses the website title/headline/about fields, not
    -- these duplicate master-profile identity fields. Keep them empty.
    'first_name', '',
    'last_name', '',
    'headline', '',
    'summary', case
      when coalesce(website_row.content->>'aboutLinked', 'false') = 'true'
        and coalesce(website_row.content->'enabled','[]'::jsonb) ? 'About me'
        then coalesce(master.summary, '')
      else ''
    end,
    'skills', case when coalesce(website_row.content->'enabled','[]'::jsonb) ? 'Skills' then to_jsonb(coalesce(master.skills, '{}'::text[])) else '[]'::jsonb end,
    'certifications', case when coalesce(website_row.content->'enabled','[]'::jsonb) ? 'Certifications' then coalesce(master.certifications, '[]'::jsonb) else '[]'::jsonb end,
    'email', case when coalesce(website_row.content->'enabled','[]'::jsonb) ? 'Contact' then coalesce(master.email,'') else '' end,
    'website_url', case when coalesce(website_row.content->'enabled','[]'::jsonb) ? 'Contact' then coalesce(master.website_url,'') else '' end
  );

  select coalesce(jsonb_agg(jsonb_build_object(
    'role', role, 'company', company, 'location', location,
    'start_date', start_date, 'end_date', end_date, 'description', description
  ) order by sort_order, created_at), '[]'::jsonb)
  into public_experiences from public.experiences
  where user_id = owner_id
    and coalesce(website_row.content->'enabled','[]'::jsonb) ? 'Experience';

  select coalesce(jsonb_agg(jsonb_build_object(
    'school', school, 'degree', degree, 'field', field,
    'start_date', start_date, 'end_date', end_date, 'description', description
  ) order by sort_order, created_at), '[]'::jsonb)
  into public_education from public.educations
  where user_id = owner_id
    and coalesce(website_row.content->'enabled','[]'::jsonb) ? 'Education';

  select coalesce(jsonb_agg(jsonb_build_object(
    'title', title, 'description', description, 'project_url', project_url
  ) order by sort_order, created_at), '[]'::jsonb)
  into public_projects from public.projects
  where user_id = owner_id
    and coalesce(website_row.content->'enabled','[]'::jsonb) ? 'Selected projects';

  next_title := case when coalesce((website_row.content->>'titleLinked')::boolean, false)
    then trim(concat_ws(' ', master.first_name, master.last_name))
    else website_row.title end;

  next_content := jsonb_set(website_row.content, '{profile}', public_profile, true);
  next_content := jsonb_set(next_content, '{experiences}', public_experiences, true);
  next_content := jsonb_set(next_content, '{education}', public_education, true);
  next_content := jsonb_set(next_content, '{profileProjects}', public_projects, true);

  if coalesce((website_row.content->>'titleLinked')::boolean, false) then
    next_content := jsonb_set(next_content, '{title}', to_jsonb(next_title), true);
  end if;
  if coalesce((website_row.content->>'headlineLinked')::boolean, false) then
    next_content := jsonb_set(next_content, '{headline}', to_jsonb(coalesce(master.headline,'')), true);
  end if;
  if coalesce((website_row.content->>'aboutLinked')::boolean, false) then
    next_content := jsonb_set(
      next_content,
      '{about}',
      to_jsonb(case
        when coalesce(website_row.content->'enabled','[]'::jsonb) ? 'About me'
          then coalesce(master.summary,'')
        else ''
      end),
      true
    );
  end if;

  update public.websites
  set title = coalesce(next_title, title),
      content = next_content
  where user_id = owner_id;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

drop trigger if exists sync_website_after_profile_change on public.profiles;
create trigger sync_website_after_profile_change
after insert or update on public.profiles
for each row execute function public.sync_website_from_master_profile();

drop trigger if exists sync_website_after_experience_change on public.experiences;
create trigger sync_website_after_experience_change
after insert or update or delete on public.experiences
for each row execute function public.sync_website_from_master_profile();

drop trigger if exists sync_website_after_education_change on public.educations;
create trigger sync_website_after_education_change
after insert or update or delete on public.educations
for each row execute function public.sync_website_from_master_profile();

drop trigger if exists sync_website_after_project_change on public.projects;
create trigger sync_website_after_project_change
after insert or update or delete on public.projects
for each row execute function public.sync_website_from_master_profile();

revoke all on function public.sync_website_from_master_profile() from public;
