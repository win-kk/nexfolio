-- Allow signed-in users to insert their own AI usage rows.
-- Server routes log generations and count recent rows for per-user quotas
-- without a service-role key. Users still cannot update or delete logs.

grant select, insert on public.ai_generation_logs to authenticated;

drop policy if exists "Users can insert their own AI usage" on public.ai_generation_logs;
create policy "Users can insert their own AI usage"
  on public.ai_generation_logs
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);
