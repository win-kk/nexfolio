-- Public website rows are intentionally readable by anonymous visitors.
-- Keep only fields required by the public portfolio renderer; never expose
-- internal row IDs, owner IDs, timestamps, or storage metadata.
update public.websites as website
set content =
  jsonb_set(
    jsonb_set(
      jsonb_set(
        website.content,
        '{experiences}',
        coalesce((
          select jsonb_agg(jsonb_build_object(
            'role', coalesce(item->>'role',''),
            'company', coalesce(item->>'company',''),
            'location', coalesce(item->>'location',''),
            'start_date', coalesce(item->>'start_date',''),
            'end_date', coalesce(item->>'end_date',''),
            'description', coalesce(item->>'description','')
          ) order by ord)
          from jsonb_array_elements(
            case when jsonb_typeof(website.content->'experiences') = 'array'
              then website.content->'experiences' else '[]'::jsonb end
          ) with ordinality as rows(item, ord)
        ), '[]'::jsonb),
        true
      ),
      '{education}',
      coalesce((
        select jsonb_agg(jsonb_build_object(
          'school', coalesce(item->>'school',''),
          'degree', coalesce(item->>'degree',''),
          'field', coalesce(item->>'field',''),
          'start_date', coalesce(item->>'start_date',''),
          'end_date', coalesce(item->>'end_date',''),
          'description', coalesce(item->>'description','')
        ) order by ord)
        from jsonb_array_elements(
          case when jsonb_typeof(website.content->'education') = 'array'
            then website.content->'education' else '[]'::jsonb end
        ) with ordinality as rows(item, ord)
      ), '[]'::jsonb),
      true
    ),
    '{profileProjects}',
    coalesce((
      select jsonb_agg(jsonb_build_object(
        'title', coalesce(item->>'title',''),
        'description', coalesce(item->>'description',''),
        'project_url', coalesce(item->>'project_url','')
      ) order by ord)
      from jsonb_array_elements(
        case when jsonb_typeof(website.content->'profileProjects') = 'array'
          then website.content->'profileProjects' else '[]'::jsonb end
      ) with ordinality as rows(item, ord)
    ), '[]'::jsonb),
    true
  )
where website.content ?| array['experiences','education','profileProjects'];
