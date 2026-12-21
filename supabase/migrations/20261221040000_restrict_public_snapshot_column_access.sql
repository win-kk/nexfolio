-- Public clients may read only intentionally published snapshots, never private drafts.
revoke all on table public.website_publications from anon;
grant select (id,title,slug,visibility,theme,published_snapshot,published_at,created_at,updated_at)
  on table public.website_publications to anon;

revoke all on table public.resumes from anon;
grant select (id,name,target_role,template,slug,is_public,public_content,updated_at)
  on table public.resumes to anon;

-- Authenticated owners retain normal CRUD under owner-scoped RLS.
grant select, insert, update, delete on public.website_publications to authenticated;
grant select, insert, update, delete on public.resumes to authenticated;
