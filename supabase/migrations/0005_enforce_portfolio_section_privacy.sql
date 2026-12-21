-- Enforce section visibility on portfolios that were saved before privacy filtering.
-- Published website rows are publicly readable, so disabled sections must be empty
-- in the stored JSON as well as hidden by the renderer.
update public.websites as website
set content =
  jsonb_set(
    jsonb_set(
      jsonb_set(
        jsonb_set(
          jsonb_set(
            jsonb_set(
              coalesce(website.content, '{}'::jsonb),
              '{about}',
              to_jsonb(case
                when coalesce(website.content->'enabled', '[]'::jsonb) ? 'About me'
                  then coalesce(website.content->>'about', '')
                else ''
              end),
              true
            ),
            '{profile}',
            jsonb_build_object(
              'first_name', coalesce(website.content #>> '{profile,first_name}', ''),
              'last_name', coalesce(website.content #>> '{profile,last_name}', ''),
              'headline', coalesce(website.content #>> '{profile,headline}', ''),
              'summary', case when coalesce(website.content->'enabled', '[]'::jsonb) ? 'About me'
                then coalesce(website.content #>> '{profile,summary}', '') else '' end,
              'skills', case when coalesce(website.content->'enabled', '[]'::jsonb) ? 'Skills'
                then coalesce(website.content #> '{profile,skills}', '[]'::jsonb) else '[]'::jsonb end,
              'certifications', case when coalesce(website.content->'enabled', '[]'::jsonb) ? 'Certifications'
                then coalesce(website.content #> '{profile,certifications}', '[]'::jsonb) else '[]'::jsonb end,
              'email', case when coalesce(website.content->'enabled', '[]'::jsonb) ? 'Contact'
                then coalesce(website.content #>> '{profile,email}', '') else '' end,
              'website_url', case when coalesce(website.content->'enabled', '[]'::jsonb) ? 'Contact'
                then coalesce(website.content #>> '{profile,website_url}', '') else '' end
            ),
            true
          ),
          '{experiences}',
          case when coalesce(website.content->'enabled', '[]'::jsonb) ? 'Experience'
            then coalesce(website.content->'experiences', '[]'::jsonb) else '[]'::jsonb end,
          true
        ),
        '{education}',
        case when coalesce(website.content->'enabled', '[]'::jsonb) ? 'Education'
          then coalesce(website.content->'education', '[]'::jsonb) else '[]'::jsonb end,
        true
      ),
      '{profileProjects}',
      case when coalesce(website.content->'enabled', '[]'::jsonb) ? 'Selected projects'
        then coalesce(website.content->'profileProjects', '[]'::jsonb) else '[]'::jsonb end,
      true
    ),
    '{projects}',
    case when coalesce(website.content->'enabled', '[]'::jsonb) ? 'Selected projects'
      then coalesce(website.content->'projects', '[]'::jsonb) else '[]'::jsonb end,
    true
  )
where website.content is not null;
