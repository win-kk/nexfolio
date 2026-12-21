-- Nexfolio durable workspace schema
-- Apply with the Supabase SQL editor or Supabase CLI after creating a project.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  first_name text not null default '',
  last_name text not null default '',
  headline text not null default '',
  email text not null default '',
  location text not null default '',
  website_url text not null default '',
  projects_text text not null default '',
  summary text not null default '',
  skills text[] not null default '{}',
  languages jsonb not null default '[]'::jsonb,
  social_links jsonb not null default '[]'::jsonb,
  certifications jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default '',
  company text not null default '',
  location text not null default '',
  start_date text not null default '',
  end_date text not null default '',
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.educations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  school text not null default '',
  degree text not null default '',
  field text not null default '',
  start_date text not null default '',
  end_date text not null default '',
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default '',
  description text not null default '',
  project_url text not null default '',
  image_url text not null default '',
  technologies text[] not null default '{}',
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  target_role text not null default '',
  purpose text not null default '',
  template text not null default 'Professional',
  slug text unique,
  content jsonb not null default '{}'::jsonb,
  is_public boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint resumes_slug_format check (slug is null or slug ~ '^[a-z0-9-]{3,80}$')
);

create table if not exists public.websites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  title text not null default '',
  slug text unique,
  template text not null default 'Minimal',
  theme text not null default 'navy',
  content jsonb not null default '{}'::jsonb,
  is_public boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint websites_slug_format check (slug is null or slug ~ '^[a-z0-9-]{3,80}$')
);

create index if not exists experiences_user_sort_idx on public.experiences(user_id, sort_order);
create index if not exists educations_user_sort_idx on public.educations(user_id, sort_order);
create index if not exists projects_user_sort_idx on public.projects(user_id, sort_order);
create index if not exists resumes_user_updated_idx on public.resumes(user_id, updated_at desc);

-- Updated-at triggers.
do $$
declare t text;
begin
  foreach t in array array['profiles','experiences','educations','projects','resumes','websites'] loop
    execute format('drop trigger if exists %I_set_updated_at on public.%I', t, t);
    execute format('create trigger %I_set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t, t);
  end loop;
end $$;

-- Create an empty master profile automatically when a user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, first_name, last_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'first_name', ''),
    coalesce(new.raw_user_meta_data ->> 'last_name', ''),
    coalesce(new.email, '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.experiences enable row level security;
alter table public.educations enable row level security;
alter table public.projects enable row level security;
alter table public.resumes enable row level security;
alter table public.websites enable row level security;

-- Private workspace data: only its owner can read or change it.
drop policy if exists "Owners manage their profile" on public.profiles;
create policy "Owners manage their profile" on public.profiles
  for all to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "Owners manage experiences" on public.experiences;
create policy "Owners manage experiences" on public.experiences
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Owners manage educations" on public.educations;
create policy "Owners manage educations" on public.educations
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Owners manage projects" on public.projects;
create policy "Owners manage projects" on public.projects
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Owners manage resumes" on public.resumes;
create policy "Owners manage resumes" on public.resumes
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Public can view published resumes" on public.resumes;
create policy "Public can view published resumes" on public.resumes
  for select to anon, authenticated using (is_public = true and slug is not null);

drop policy if exists "Owners manage website" on public.websites;
create policy "Owners manage website" on public.websites
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Public can view published websites" on public.websites;
create policy "Public can view published websites" on public.websites
  for select to anon, authenticated using (is_public = true and slug is not null);

-- Public website/resume records are intentionally separate from private profile tables.
-- Do not add public policies to profiles, experiences, educations, or projects.


-- Save a complete master profile and its child records atomically.
drop function if exists public.save_master_profile(jsonb, jsonb, jsonb);
create or replace function public.save_master_profile(
  p_profile jsonb,
  p_experiences jsonb default '[]'::jsonb,
  p_educations jsonb default '[]'::jsonb,
  p_projects jsonb default '[]'::jsonb
)
returns void
language plpgsql
set search_path = ''
as $$
declare
  owner_id uuid := auth.uid();
begin
  if owner_id is null then
    raise exception 'Authentication required';
  end if;

  insert into public.profiles (
    id, first_name, last_name, headline, email, location, website_url,
    projects_text, summary, skills, certifications, languages, social_links
  ) values (
    owner_id,
    coalesce(p_profile->>'first_name', ''),
    coalesce(p_profile->>'last_name', ''),
    coalesce(p_profile->>'headline', ''),
    coalesce(p_profile->>'email', ''),
    coalesce(p_profile->>'location', ''),
    coalesce(p_profile->>'website_url', ''),
    coalesce(p_profile->>'projects_text', ''),
    coalesce(p_profile->>'summary', ''),
    array(select jsonb_array_elements_text(coalesce(p_profile->'skills', '[]'::jsonb))),
    coalesce(p_profile->'certifications', '[]'::jsonb),
    coalesce(p_profile->'languages', '[]'::jsonb),
    coalesce(p_profile->'social_links', '[]'::jsonb)
  )
  on conflict (id) do update set
    first_name = excluded.first_name,
    last_name = excluded.last_name,
    headline = excluded.headline,
    email = excluded.email,
    location = excluded.location,
    website_url = excluded.website_url,
    projects_text = excluded.projects_text,
    summary = excluded.summary,
    skills = excluded.skills,
    certifications = excluded.certifications,
    languages = excluded.languages,
    social_links = excluded.social_links;

  delete from public.experiences where user_id = owner_id;
  insert into public.experiences (user_id, role, company, location, start_date, end_date, description, sort_order)
  select owner_id, coalesce(x.role, ''), coalesce(x.company, ''), coalesce(x.location, ''), coalesce(x.start_date, ''), coalesce(x.end_date, ''), coalesce(x.description, ''), coalesce(x.sort_order, 0)
  from jsonb_to_recordset(coalesce(p_experiences, '[]'::jsonb)) as x(
    role text, company text, location text, start_date text, end_date text, description text, sort_order integer
  );

  delete from public.educations where user_id = owner_id;
  insert into public.educations (user_id, school, degree, field, start_date, end_date, description, sort_order)
  select owner_id, coalesce(x.school, ''), coalesce(x.degree, ''), coalesce(x.field, ''), coalesce(x.start_date, ''), coalesce(x.end_date, ''), coalesce(x.description, ''), coalesce(x.sort_order, 0)
  from jsonb_to_recordset(coalesce(p_educations, '[]'::jsonb)) as x(
    school text, degree text, field text, start_date text, end_date text, description text, sort_order integer
  );
  delete from public.projects where user_id = owner_id;
  insert into public.projects (user_id, title, description, project_url, image_url, technologies, sort_order)
  select owner_id, coalesce(x.title, ''), coalesce(x.description, ''), coalesce(x.project_url, ''), coalesce(x.image_url, ''), coalesce(x.technologies, '{}'::text[]), coalesce(x.sort_order, 0)
  from jsonb_to_recordset(coalesce(p_projects, '[]'::jsonb)) as x(
    title text, description text, project_url text, image_url text, technologies text[], sort_order integer
  );
end;
$$;

revoke all on function public.save_master_profile(jsonb, jsonb, jsonb, jsonb) from public;
grant execute on function public.save_master_profile(jsonb, jsonb, jsonb, jsonb) to authenticated;
