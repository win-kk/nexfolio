-- Owner-chosen vanity slugs for portfolios and resumes.
-- Changing a slug stores the previous value so public URLs keep working.

create table if not exists public.publication_slug_redirects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('portfolio', 'resume')),
  resource_id uuid not null,
  old_slug text not null,
  created_at timestamptz not null default now(),
  unique (kind, old_slug)
);

create index if not exists publication_slug_redirects_user_idx
  on public.publication_slug_redirects(user_id);
create index if not exists publication_slug_redirects_resource_idx
  on public.publication_slug_redirects(kind, resource_id);

alter table public.publication_slug_redirects enable row level security;

drop policy if exists "Owners read their slug redirects" on public.publication_slug_redirects;
create policy "Owners read their slug redirects"
  on public.publication_slug_redirects
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Owners insert their slug redirects" on public.publication_slug_redirects;
create policy "Owners insert their slug redirects"
  on public.publication_slug_redirects
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Owners update their slug redirects" on public.publication_slug_redirects;
create policy "Owners update their slug redirects"
  on public.publication_slug_redirects
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Owners delete their slug redirects" on public.publication_slug_redirects;
create policy "Owners delete their slug redirects"
  on public.publication_slug_redirects
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.publication_slug_redirects to authenticated;
revoke all on public.publication_slug_redirects from anon, public;

create or replace function public.nexfolio_slug_is_reserved(p_slug text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select lower(btrim(coalesce(p_slug, ''))) = any (array[
    'admin', 'api', 'auth', 'callback', 'dashboard', 'demo', 'favicon',
    'forgot-password', 'help', 'login', 'logout', 'nexfolio', 'p', 'r',
    'robots', 'settings', 'signup', 'sitemap', 'static', 'update-password',
    'www', 'assets', 'media', 'account', 'export', 'delete'
  ]);
$$;

create or replace function public.nexfolio_normalize_vanity_slug(p_slug text)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  v text := lower(btrim(coalesce(p_slug, '')));
begin
  if v = '' then
    raise exception 'Enter a slug' using errcode = '22023';
  end if;
  if char_length(v) < 3 or char_length(v) > 48 then
    raise exception 'Slug must be 3 to 48 characters' using errcode = '22023';
  end if;
  if v !~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' then
    raise exception 'Use lowercase letters, numbers, and single hyphens' using errcode = '22023';
  end if;
  if public.nexfolio_slug_is_reserved(v) then
    raise exception 'That slug is reserved' using errcode = '22023';
  end if;
  return v;
end;
$$;

create or replace function public.set_publication_slug(
  p_kind text,
  p_resource_id uuid,
  p_slug text
) returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_slug text;
  v_old text;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;
  if p_kind not in ('portfolio', 'resume') then
    raise exception 'Unknown publication kind' using errcode = '22023';
  end if;

  v_slug := public.nexfolio_normalize_vanity_slug(p_slug);

  if p_kind = 'portfolio' then
    select slug into v_old
    from public.website_publications
    where id = p_resource_id and user_id = v_user_id;
    if v_old is null then
      raise exception 'Portfolio not found' using errcode = 'P0002';
    end if;
    if exists (
      select 1 from public.website_publications
      where slug = v_slug and id <> p_resource_id
    ) or exists (
      select 1 from public.publication_slug_redirects
      where kind = 'portfolio' and old_slug = v_slug and resource_id <> p_resource_id
    ) then
      raise exception 'That slug is already taken' using errcode = '23505';
    end if;
    if v_old <> v_slug then
      insert into public.publication_slug_redirects (user_id, kind, resource_id, old_slug)
      values (v_user_id, 'portfolio', p_resource_id, v_old)
      on conflict (kind, old_slug) do update
        set resource_id = excluded.resource_id, user_id = excluded.user_id;
      delete from public.publication_slug_redirects
      where kind = 'portfolio' and resource_id = p_resource_id and old_slug = v_slug;
      update public.website_publications set slug = v_slug where id = p_resource_id and user_id = v_user_id;
    end if;
  else
    select slug into v_old
    from public.resumes
    where id = p_resource_id and user_id = v_user_id;
    if not found then
      raise exception 'Resume not found' using errcode = 'P0002';
    end if;
    if exists (
      select 1 from public.resumes
      where slug = v_slug and id <> p_resource_id
    ) or exists (
      select 1 from public.publication_slug_redirects
      where kind = 'resume' and old_slug = v_slug and resource_id <> p_resource_id
    ) then
      raise exception 'That slug is already taken' using errcode = '23505';
    end if;
    if v_old is distinct from v_slug then
      if v_old is not null then
        insert into public.publication_slug_redirects (user_id, kind, resource_id, old_slug)
        values (v_user_id, 'resume', p_resource_id, v_old)
        on conflict (kind, old_slug) do update
          set resource_id = excluded.resource_id, user_id = excluded.user_id;
      end if;
      delete from public.publication_slug_redirects
      where kind = 'resume' and resource_id = p_resource_id and old_slug = v_slug;
      update public.resumes set slug = v_slug where id = p_resource_id and user_id = v_user_id;
    end if;
  end if;

  return v_slug;
end;
$$;

create or replace function public.resolve_public_slug(p_kind text, p_slug text)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_slug text := lower(btrim(coalesce(p_slug, '')));
  v_current text;
  v_resource uuid;
begin
  if p_kind = 'portfolio' then
    select slug into v_current
    from public.website_publications
    where slug = v_slug and visibility = 'public' and published_snapshot is not null;
    if v_current is not null then
      return v_current;
    end if;
    select resource_id into v_resource
    from public.publication_slug_redirects
    where kind = 'portfolio' and old_slug = v_slug;
    if v_resource is null then
      return null;
    end if;
    select slug into v_current
    from public.website_publications
    where id = v_resource and visibility = 'public' and published_snapshot is not null;
    return v_current;
  elsif p_kind = 'resume' then
    select slug into v_current
    from public.resumes
    where slug = v_slug and is_public = true and public_content is not null;
    if v_current is not null then
      return v_current;
    end if;
    select resource_id into v_resource
    from public.publication_slug_redirects
    where kind = 'resume' and old_slug = v_slug;
    if v_resource is null then
      return null;
    end if;
    select slug into v_current
    from public.resumes
    where id = v_resource and is_public = true and public_content is not null;
    return v_current;
  end if;
  return null;
end;
$$;

revoke all on function public.nexfolio_slug_is_reserved(text) from public, anon, authenticated;
revoke all on function public.nexfolio_normalize_vanity_slug(text) from public, anon;
grant execute on function public.nexfolio_normalize_vanity_slug(text) to authenticated;
revoke all on function public.set_publication_slug(text, uuid, text) from public, anon;
grant execute on function public.set_publication_slug(text, uuid, text) to authenticated;
revoke all on function public.resolve_public_slug(text, text) from public;
grant execute on function public.resolve_public_slug(text, text) to anon, authenticated;
