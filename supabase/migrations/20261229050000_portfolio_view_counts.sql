-- Privacy-friendly portfolio view counts. Visitor IPs are never stored.
-- The app hashes a daily visitor key with VIEW_HASH_SECRET before calling this RPC.

create table if not exists public.portfolio_view_counts (
  publication_id uuid primary key references public.website_publications(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  view_count bigint not null default 0 check (view_count >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.portfolio_view_dedup (
  publication_id uuid not null references public.website_publications(id) on delete cascade,
  visitor_hash text not null,
  viewed_on date not null,
  primary key (publication_id, visitor_hash, viewed_on)
);

create index if not exists portfolio_view_counts_user_idx
  on public.portfolio_view_counts(user_id);
create index if not exists portfolio_view_dedup_day_idx
  on public.portfolio_view_dedup(viewed_on);

alter table public.portfolio_view_counts enable row level security;
alter table public.portfolio_view_dedup enable row level security;

drop policy if exists "Owners read their portfolio view counts" on public.portfolio_view_counts;
create policy "Owners read their portfolio view counts"
  on public.portfolio_view_counts
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- Dedup rows stay inaccessible to anon and authenticated clients.
revoke all on public.portfolio_view_counts from anon, public;
grant select on public.portfolio_view_counts to authenticated;
revoke all on public.portfolio_view_dedup from anon, authenticated, public;

create or replace function public.record_portfolio_view(p_slug text, p_visitor_hash text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_publication public.website_publications%rowtype;
  v_inserted integer;
begin
  if p_visitor_hash is null or char_length(p_visitor_hash) < 32 or char_length(p_visitor_hash) > 128 then
    return;
  end if;

  select * into v_publication
  from public.website_publications
  where slug = lower(btrim(coalesce(p_slug, '')))
    and visibility = 'public'
    and published_snapshot is not null;

  if not found then
    return;
  end if;

  insert into public.portfolio_view_dedup (publication_id, visitor_hash, viewed_on)
  values (v_publication.id, p_visitor_hash, (timezone('utc', now()))::date)
  on conflict do nothing;

  get diagnostics v_inserted = row_count;
  if v_inserted = 0 then
    return;
  end if;

  insert into public.portfolio_view_counts (publication_id, user_id, view_count, updated_at)
  values (v_publication.id, v_publication.user_id, 1, now())
  on conflict (publication_id) do update
    set view_count = public.portfolio_view_counts.view_count + 1,
        updated_at = now();
end;
$$;

revoke all on function public.record_portfolio_view(text, text) from public;
grant execute on function public.record_portfolio_view(text, text) to anon, authenticated;
