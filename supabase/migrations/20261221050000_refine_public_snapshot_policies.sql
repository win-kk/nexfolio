drop index if exists public.website_publications_slug_unique;
drop policy if exists "Public can read published resume snapshots" on public.resumes;
create policy "Public can read published resume snapshots"
  on public.resumes for select to anon
  using (is_public = true and slug is not null and public_content is not null);
drop policy if exists "Public can read published website snapshots" on public.website_publications;
create policy "Public can read published website snapshots"
  on public.website_publications for select to anon
  using (visibility = 'public' and published_snapshot is not null and slug is not null);
