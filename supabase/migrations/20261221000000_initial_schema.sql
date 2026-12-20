-- Nexfolio initial database schema
-- All career data is private by default. Public publishing is handled through
-- dedicated publication records and server-controlled access in a later migration.

create extension if not exists pgcrypto;

do $$ begin
  create type public.publication_visibility as enum ('private', 'public', 'unlisted', 'password_protected');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.subscription_tier as enum ('free', 'premium');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.subscription_status as enum ('inactive', 'trialing', 'active', 'past_due', 'canceled', 'expired');
exception when duplicate_object then null;
end $$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  first_name text,
  last_name text,
  headline text,
  contact_email text,
  location text,
  website_url text,
  summary text,
  avatar_path text,
  public_slug text unique,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  job_title text not null,
  company_name text not null,
  location text,
  employment_type text,
  start_date date,
  end_date date,
  is_current boolean not null default false,
  description text,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint experiences_valid_dates check (end_date is null or start_date is null or end_date >= start_date)
);

create table if not exists public.educations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  institution text not null,
  degree text,
  field_of_study text,
  location text,
  start_date date,
  end_date date,
  description text,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint educations_valid_dates check (end_date is null or start_date is null or end_date >= start_date)
);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  category text,
  proficiency text,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint skills_unique_per_user unique (user_id, name)
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  role text,
  project_url text,
  repository_url text,
  start_date date,
  end_date date,
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.certifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  issuer text,
  credential_id text,
  credential_url text,
  issue_date date,
  expiry_date date,
  does_not_expire boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.template_catalog (
  id text primary key,
  name text not null,
  category text not null,
  tier public.subscription_tier not null default 'free',
  description text,
  definition jsonb not null default '{}'::jsonb,
  version integer not null default 1,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  target_role text,
  purpose text not null default 'general',
  template_id text references public.template_catalog(id) on delete set null,
  configuration jsonb not null default '{}'::jsonb,
  is_primary boolean not null default false,
  visibility public.publication_visibility not null default 'private',
  public_slug text unique,
  published_at timestamptz,
  published_snapshot jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.resume_sections (
  id uuid primary key default gen_random_uuid(),
  resume_id uuid not null references public.resumes(id) on delete cascade,
  section_key text not null,
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  content_overrides jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint resume_sections_unique unique (resume_id, section_key)
);

create table if not exists public.website_publications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text,
  slug text not null unique,
  visibility public.publication_visibility not null default 'private',
  password_hash text,
  theme_configuration jsonb not null default '{}'::jsonb,
  selected_sections jsonb not null default '[]'::jsonb,
  published_snapshot jsonb,
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint website_password_required check (visibility <> 'password_protected' or password_hash is not null)
);

create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  bucket_path text not null unique,
  original_name text not null,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes >= 0),
  category text not null default 'other',
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.subscription_accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  tier public.subscription_tier not null default 'free',
  status public.subscription_status not null default 'inactive',
  billing_provider text,
  provider_customer_id text unique,
  provider_subscription_id text unique,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.ai_generation_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  feature text not null,
  model text,
  input_tokens integer not null default 0,
  output_tokens integer not null default 0,
  status text not null default 'completed',
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists experiences_user_order_idx on public.experiences(user_id, sort_order);
create index if not exists educations_user_order_idx on public.educations(user_id, sort_order);
create index if not exists skills_user_order_idx on public.skills(user_id, sort_order);
create index if not exists projects_user_order_idx on public.projects(user_id, sort_order);
create index if not exists certifications_user_order_idx on public.certifications(user_id, sort_order);
create index if not exists resumes_user_updated_idx on public.resumes(user_id, updated_at desc);
create index if not exists website_publications_user_idx on public.website_publications(user_id);
create index if not exists media_assets_user_idx on public.media_assets(user_id);
create index if not exists ai_generation_logs_user_date_idx on public.ai_generation_logs(user_id, created_at desc);

-- Updated-at triggers.
do $$
declare table_name text;
begin
  foreach table_name in array array[
    'profiles','experiences','educations','skills','projects','certifications',
    'template_catalog','resumes','resume_sections','website_publications','subscription_accounts'
  ] loop
    execute format('drop trigger if exists set_%I_updated_at on public.%I', table_name, table_name);
    execute format('create trigger set_%I_updated_at before update on public.%I for each row execute function public.set_updated_at()', table_name, table_name);
  end loop;
end $$;

-- Create the private profile row when a new Supabase Auth user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, first_name, last_name, contact_email)
  values (
    new.id,
    new.raw_user_meta_data ->> 'first_name',
    new.raw_user_meta_data ->> 'last_name',
    new.email
  )
  on conflict (id) do nothing;

  insert into public.subscription_accounts (user_id, tier, status)
  values (new.id, 'free', 'inactive')
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Seed the initial platform-maintained template catalog.
insert into public.template_catalog (id, name, category, tier, description, definition)
values
  ('executive', 'Executive', 'Professional', 'free', 'A confident, structured layout for experienced professionals.', '{"layout":"single-column","accent":"navy"}'),
  ('classic', 'Classic', 'Professional', 'free', 'A familiar format that keeps the focus on your experience.', '{"layout":"single-column","typography":"serif"}'),
  ('minimal', 'Minimal', 'Professional', 'free', 'Clean typography and generous whitespace.', '{"layout":"single-column","spacing":"wide"}'),
  ('modern', 'Modern', 'Professional', 'free', 'A balanced contemporary layout for any career stage.', '{"layout":"two-column","accent":"blue"}'),
  ('clean', 'Clean Slate', 'Professional', 'free', 'A simple, readable design with clear section hierarchy.', '{"layout":"single-column","spacing":"compact"}'),
  ('canvas', 'Canvas', 'Creative', 'free', 'A visual-forward resume for creative disciplines.', '{"layout":"sidebar","accent":"violet"}'),
  ('bold', 'Bold Statement', 'Creative', 'free', 'Distinctive headings and a confident visual identity.', '{"layout":"sidebar","typography":"bold"}'),
  ('scholar', 'Scholar', 'Academic', 'free', 'A structured CV for education and research.', '{"layout":"single-column","typography":"serif"}'),
  ('research', 'Research CV', 'Academic', 'free', 'Space for publications, projects, and academic work.', '{"layout":"single-column","sections":["education","publications","research"]}'),
  ('developer', 'Developer', 'Developer', 'free', 'A technical layout for skills, projects, and engineering work.', '{"layout":"two-column","sections":["skills","projects","experience"]}'),
  ('editorial', 'Editorial', 'Creative', 'premium', 'A refined editorial grid with expanded visual control.', '{"layout":"editorial","premium":true}'),
  ('studio', 'Studio', 'Creative', 'premium', 'A portfolio-inspired layout for visual storytellers.', '{"layout":"portfolio","premium":true}'),
  ('impact', 'Impact', 'Professional', 'premium', 'A high-contrast design for leadership and impact.', '{"layout":"bold","premium":true}'),
  ('research-pro', 'Research Pro', 'Academic', 'premium', 'An extended academic CV with room for detailed work.', '{"layout":"academic-extended","premium":true}')
on conflict (id) do update set
  name = excluded.name,
  category = excluded.category,
  tier = excluded.tier,
  description = excluded.description,
  definition = excluded.definition,
  updated_at = timezone('utc', now());

-- Enable row-level security for all user-owned data.
alter table public.profiles enable row level security;
alter table public.experiences enable row level security;
alter table public.educations enable row level security;
alter table public.skills enable row level security;
alter table public.projects enable row level security;
alter table public.certifications enable row level security;
alter table public.resumes enable row level security;
alter table public.resume_sections enable row level security;
alter table public.website_publications enable row level security;
alter table public.media_assets enable row level security;
alter table public.subscription_accounts enable row level security;
alter table public.ai_generation_logs enable row level security;
alter table public.template_catalog enable row level security;

-- Profile access is owner-only until a separate safe public publishing layer is added.
create policy "Users can read their own profile" on public.profiles for select to authenticated using (auth.uid() = id);
create policy "Users can create their own profile" on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy "Users can update their own profile" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create policy "Users can delete their own profile" on public.profiles for delete to authenticated using (auth.uid() = id);

create policy "Users manage their own experiences" on public.experiences for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage their own educations" on public.educations for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage their own skills" on public.skills for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage their own projects" on public.projects for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage their own certifications" on public.certifications for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage their own resumes" on public.resumes for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users can manage sections of their resumes" on public.resume_sections
  for all to authenticated
  using (exists (select 1 from public.resumes r where r.id = resume_id and r.user_id = auth.uid()))
  with check (exists (select 1 from public.resumes r where r.id = resume_id and r.user_id = auth.uid()));

create policy "Users manage their own website publications" on public.website_publications for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage their own media metadata" on public.media_assets for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can read their own subscription" on public.subscription_accounts for select to authenticated using (auth.uid() = user_id);
create policy "Users can read their own AI usage" on public.ai_generation_logs for select to authenticated using (auth.uid() = user_id);

create policy "Anyone can read active templates" on public.template_catalog
  for select to anon, authenticated using (is_active = true);

-- Private user media bucket. Per-file and per-plan quotas are enforced by server logic.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'career-assets',
  'career-assets',
  false,
  52428800,
  array['image/jpeg','image/png','image/webp','application/pdf','video/mp4']
)
on conflict (id) do update set
  public = false,
  file_size_limit = 52428800,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Users can read their own career assets" on storage.objects
  for select to authenticated
  using (bucket_id = 'career-assets' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users can upload their own career assets" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'career-assets' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users can update their own career assets" on storage.objects
  for update to authenticated
  using (bucket_id = 'career-assets' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'career-assets' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users can delete their own career assets" on storage.objects
  for delete to authenticated
  using (bucket_id = 'career-assets' and (storage.foldername(name))[1] = auth.uid()::text);
