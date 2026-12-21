-- Harden trigger function execution and improve RLS/index performance.
-- Trigger execution does not require direct RPC access to handle_new_user().
alter function public.handle_new_user() set search_path = '';
revoke all on function public.handle_new_user() from public, anon, authenticated;

alter function public.set_updated_at() set search_path = public;

create index if not exists resumes_template_id_idx
  on public.resumes(template_id);

-- Evaluate auth.uid() once per statement rather than once per row.
drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
drop policy if exists "Users can create their own profile" on public.profiles;
create policy "Users can create their own profile" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);
drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
drop policy if exists "Users can delete their own profile" on public.profiles;
create policy "Users can delete their own profile" on public.profiles
  for delete to authenticated using ((select auth.uid()) = id);

drop policy if exists "Users manage their own experiences" on public.experiences;
create policy "Users manage their own experiences" on public.experiences
  for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Users manage their own educations" on public.educations;
create policy "Users manage their own educations" on public.educations
  for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Users manage their own skills" on public.skills;
create policy "Users manage their own skills" on public.skills
  for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Users manage their own projects" on public.projects;
create policy "Users manage their own projects" on public.projects
  for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Users manage their own certifications" on public.certifications;
create policy "Users manage their own certifications" on public.certifications
  for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Users manage their own resumes" on public.resumes;
create policy "Users manage their own resumes" on public.resumes
  for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "Users can manage sections of their resumes" on public.resume_sections;
create policy "Users can manage sections of their resumes" on public.resume_sections
  for all to authenticated
  using (exists (
    select 1 from public.resumes r
    where r.id = resume_id and r.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.resumes r
    where r.id = resume_id and r.user_id = (select auth.uid())
  ));

drop policy if exists "Users manage their own website publications" on public.website_publications;
create policy "Users manage their own website publications" on public.website_publications
  for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Users manage their own media metadata" on public.media_assets;
create policy "Users manage their own media metadata" on public.media_assets
  for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Users can read their own subscription" on public.subscription_accounts;
create policy "Users can read their own subscription" on public.subscription_accounts
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users can read their own AI usage" on public.ai_generation_logs;
create policy "Users can read their own AI usage" on public.ai_generation_logs
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Users can read their own career assets" on storage.objects;
create policy "Users can read their own career assets" on storage.objects
  for select to authenticated
  using (bucket_id = 'career-assets' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "Users can upload their own career assets" on storage.objects;
create policy "Users can upload their own career assets" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'career-assets' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "Users can update their own career assets" on storage.objects;
create policy "Users can update their own career assets" on storage.objects
  for update to authenticated
  using (bucket_id = 'career-assets' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'career-assets' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "Users can delete their own career assets" on storage.objects;
create policy "Users can delete their own career assets" on storage.objects
  for delete to authenticated
  using (bucket_id = 'career-assets' and (storage.foldername(name))[1] = (select auth.uid())::text);
