-- Remove private master-profile fields from public website records.
-- Public website rows are readable by anyone when published, so only retain
-- fields rendered by the public portfolio. Contact details are retained only
-- when the owner has enabled the Contact section.
update public.websites
set content = jsonb_set(
  content,
  '{profile}',
  jsonb_build_object(
    'first_name', coalesce(content #>> '{profile,first_name}', ''),
    'last_name', coalesce(content #>> '{profile,last_name}', ''),
    'headline', coalesce(content #>> '{profile,headline}', ''),
    'summary', coalesce(content #>> '{profile,summary}', ''),
    'skills', coalesce(content #> '{profile,skills}', '[]'::jsonb),
    'certifications', coalesce(content #> '{profile,certifications}', '[]'::jsonb),
    'email', case when coalesce(content->'enabled','[]'::jsonb) ? 'Contact' then coalesce(content #>> '{profile,email}', '') else '' end,
    'website_url', case when coalesce(content->'enabled','[]'::jsonb) ? 'Contact' then coalesce(content #>> '{profile,website_url}', '') else '' end
  ),
  true
)
where content ? 'profile';
