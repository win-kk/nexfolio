-- Local / development sample data for Nexfolio.
-- Load this only after every file in supabase/migrations/ has been applied.
-- Do not run this against production.

-- Sample account (local only):
--   email:    alex.morgan@example.com
--   password: nexfolio-local-demo

create extension if not exists pgcrypto;

do $$
declare
  demo_id uuid := '11111111-1111-4111-8111-111111111111';
  demo_email text := 'alex.morgan@example.com';
begin
  delete from auth.users where id = demo_id or email = demo_email;

  insert into auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at,
    confirmation_token,
    recovery_token,
    email_change_token_new,
    email_change
  ) values (
    '00000000-0000-0000-0000-000000000000',
    demo_id,
    'authenticated',
    'authenticated',
    demo_email,
    crypt('nexfolio-local-demo', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"first_name":"Alex","last_name":"Morgan"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    ''
  );

  insert into auth.identities (
    id,
    user_id,
    identity_data,
    provider,
    provider_id,
    last_sign_in_at,
    created_at,
    updated_at
  ) values (
    demo_id,
    demo_id,
    jsonb_build_object('sub', demo_id::text, 'email', demo_email),
    'email',
    demo_id::text,
    now(),
    now(),
    now()
  )
  on conflict do nothing;
end $$;

update public.profiles
set
  first_name = 'Alex',
  last_name = 'Morgan',
  headline = 'Software Engineering Student | Full-stack Developer',
  contact_email = 'alex.morgan@example.com',
  email = 'alex.morgan@example.com',
  location = 'Chiang Mai, Thailand',
  website_url = 'https://alexmorgan.dev',
  summary = 'Software engineering student who ships practical web products. Builds typed React and Next.js interfaces, writes SQL-backed APIs, and cares about accessible flows, clear writing, and maintainable code.',
  skills = array[
    'TypeScript', 'JavaScript', 'React', 'Next.js', 'Node.js', 'Java', 'SQL',
    'PostgreSQL', 'Git', 'HTML', 'CSS', 'REST APIs', 'Problem Solving'
  ],
  certifications = array['freeCodeCamp Responsive Web Design'],
  languages = array['English', 'Thai'],
  social_links = array['https://github.com/alexmorgan', 'https://alexmorgan.dev'],
  public_slug = 'alex-morgan',
  updated_at = now()
where id = '11111111-1111-4111-8111-111111111111';

delete from public.experiences where user_id = '11111111-1111-4111-8111-111111111111';
delete from public.educations where user_id = '11111111-1111-4111-8111-111111111111';
delete from public.projects where user_id = '11111111-1111-4111-8111-111111111111';
delete from public.skills where user_id = '11111111-1111-4111-8111-111111111111';
delete from public.resumes where user_id = '11111111-1111-4111-8111-111111111111';
delete from public.website_publications where user_id = '11111111-1111-4111-8111-111111111111';

insert into public.experiences (
  user_id, job_title, company_name, role, company, location, employment_type,
  start_date, end_date, is_current, description, sort_order
) values
  (
    '11111111-1111-4111-8111-111111111111',
    'Web Development Intern',
    'Northstar Digital',
    'Web Development Intern',
    'Northstar Digital',
    'Remote',
    'Internship',
    '2025-06-01',
    '2025-08-01',
    false,
    'Built reusable React components for a client dashboard, added TypeScript types to form flows, and paired with design to tighten keyboard navigation on checkout pages.',
    0
  ),
  (
    '11111111-1111-4111-8111-111111111111',
    'Undergraduate Teaching Assistant',
    'Chiang Mai University',
    'Undergraduate Teaching Assistant',
    'Chiang Mai University',
    'Chiang Mai, Thailand',
    'Part-time',
    '2026-01-01',
    null,
    true,
    'Led weekly lab sessions for an introductory web course, reviewed student projects for Git hygiene and readable UI, and wrote short guides for common debugging mistakes.',
    1
  );

insert into public.educations (
  user_id, institution, school, degree, field_of_study, field, location,
  start_date, end_date, sort_order
) values (
  '11111111-1111-4111-8111-111111111111',
  'Chiang Mai University',
  'Chiang Mai University',
  'Bachelor of Software Engineering',
  'Software Engineering',
  'Software Engineering',
  'Chiang Mai, Thailand',
  '2025-01-01',
  '2029-01-01',
  0
);

insert into public.projects (
  user_id, title, description, role, project_url, repository_url,
  is_featured, technologies, sort_order
) values
  (
    '11111111-1111-4111-8111-111111111111',
    'Campus Connect',
    'A student community platform that lists campus events, club pages, and study spaces in one searchable feed. Built with Next.js, TypeScript, and PostgreSQL.',
    'Full-stack developer',
    'https://github.com/alexmorgan/campus-connect',
    'https://github.com/alexmorgan/campus-connect',
    true,
    array['Next.js', 'TypeScript', 'PostgreSQL'],
    0
  ),
  (
    '11111111-1111-4111-8111-111111111111',
    'Study Planner',
    'A responsive planner for weekly coursework, with task grouping, due-date reminders, and a compact progress dashboard.',
    'Frontend developer',
    'https://github.com/alexmorgan/study-planner',
    'https://github.com/alexmorgan/study-planner',
    true,
    array['React', 'TypeScript', 'CSS'],
    1
  ),
  (
    '11111111-1111-4111-8111-111111111111',
    'Lab Queue',
    'A small Next.js booking board that lets students reserve lab benches and see remaining slots without emailing a coordinator.',
    'Full-stack developer',
    'https://github.com/alexmorgan/lab-queue',
    'https://github.com/alexmorgan/lab-queue',
    false,
    array['Next.js', 'SQL'],
    2
  );

insert into public.skills (user_id, name, category, proficiency, sort_order)
select
  '11111111-1111-4111-8111-111111111111',
  skill,
  'Technical',
  'Intermediate',
  ordinality - 1
from unnest(array[
  'TypeScript', 'JavaScript', 'React', 'Next.js', 'Node.js', 'Java', 'SQL',
  'PostgreSQL', 'Git', 'HTML', 'CSS', 'REST APIs', 'Problem Solving'
]) with ordinality as skills(skill, ordinality);

insert into public.resumes (
  id, user_id, name, target_role, purpose, template, is_primary, is_public,
  slug, content, visibility
) values
  (
    '22222222-2222-4222-8222-222222222201',
    '11111111-1111-4111-8111-111111111111',
    'Software Engineer',
    'Junior Software Engineer',
    'Job application',
    'Professional',
    true,
    true,
    'alex-morgan-resume',
    '{
      "sections": ["Professional summary", "Experience", "Education", "Skills", "Projects"],
      "includeContact": false,
      "profile": {
        "first_name": "Alex",
        "last_name": "Morgan",
        "headline": "Software Engineering Student | Full-stack Developer",
        "email": "alex.morgan@example.com",
        "location": "Chiang Mai, Thailand",
        "website_url": "https://alexmorgan.dev",
        "summary": "Software engineering student who ships practical web products. Builds typed React and Next.js interfaces, writes SQL-backed APIs, and cares about accessible flows, clear writing, and maintainable code.",
        "skills": ["TypeScript", "JavaScript", "React", "Next.js", "Node.js", "Java", "SQL", "PostgreSQL", "Git", "HTML", "CSS", "REST APIs", "Problem Solving"]
      },
      "profileSnapshot": {
        "name": "Alex Morgan",
        "headline": "Software Engineering Student | Full-stack Developer",
        "summary": "Software engineering student who ships practical web products with TypeScript, React, Next.js, and SQL.",
        "skills": "TypeScript, JavaScript, React, Next.js, Node.js, Java, SQL, PostgreSQL, Git, HTML, CSS, REST APIs, Problem Solving"
      },
      "experiences": [
        {
          "role": "Web Development Intern",
          "company": "Northstar Digital",
          "location": "Remote",
          "start_date": "06/2025",
          "end_date": "08/2025",
          "description": "Built reusable React components for a client dashboard, added TypeScript types to form flows, and paired with design to tighten keyboard navigation on checkout pages."
        },
        {
          "role": "Undergraduate Teaching Assistant",
          "company": "Chiang Mai University",
          "location": "Chiang Mai, Thailand",
          "start_date": "01/2026",
          "end_date": "Present",
          "description": "Led weekly lab sessions for an introductory web course, reviewed student projects for Git hygiene and readable UI, and wrote short guides for common debugging mistakes."
        }
      ],
      "education": [
        {
          "school": "Chiang Mai University",
          "degree": "Bachelor of Software Engineering",
          "field": "Software Engineering",
          "start_date": "2025",
          "end_date": "2029"
        }
      ],
      "projects": [
        {
          "title": "Campus Connect",
          "description": "A student community platform that lists campus events, club pages, and study spaces in one searchable feed. Built with Next.js, TypeScript, and PostgreSQL.",
          "project_url": "https://github.com/alexmorgan/campus-connect"
        },
        {
          "title": "Study Planner",
          "description": "A responsive planner for weekly coursework, with task grouping, due-date reminders, and a compact progress dashboard.",
          "project_url": "https://github.com/alexmorgan/study-planner"
        },
        {
          "title": "Lab Queue",
          "description": "A small Next.js booking board that lets students reserve lab benches and see remaining slots without emailing a coordinator.",
          "project_url": "https://github.com/alexmorgan/lab-queue"
        }
      ]
    }'::jsonb,
    'public'
  ),
  (
    '22222222-2222-4222-8222-222222222202',
    '11111111-1111-4111-8111-111111111111',
    'Internship Resume',
    'Software Engineering Intern',
    'Internship',
    'Modern',
    false,
    false,
    null,
    '{
      "sections": ["Professional summary", "Education", "Skills", "Projects"],
      "includeContact": false,
      "profile": {
        "first_name": "Alex",
        "last_name": "Morgan",
        "headline": "Software Engineering Student | Full-stack Developer",
        "email": "alex.morgan@example.com",
        "location": "Chiang Mai, Thailand",
        "website_url": "https://alexmorgan.dev",
        "summary": "Software engineering student looking for an internship where I can ship typed web features, write clear documentation, and learn from a product team.",
        "skills": ["TypeScript", "JavaScript", "React", "Next.js", "SQL", "Git", "HTML", "CSS"]
      },
      "profileSnapshot": {
        "name": "Alex Morgan",
        "headline": "Software Engineering Student | Full-stack Developer",
        "summary": "Software engineering student looking for an internship on a product team.",
        "skills": "TypeScript, JavaScript, React, Next.js, SQL, Git, HTML, CSS"
      },
      "experiences": [],
      "education": [
        {
          "school": "Chiang Mai University",
          "degree": "Bachelor of Software Engineering",
          "field": "Software Engineering",
          "start_date": "2025",
          "end_date": "2029"
        }
      ],
      "projects": [
        {
          "title": "Campus Connect",
          "description": "A student community platform that lists campus events, club pages, and study spaces in one searchable feed.",
          "project_url": "https://github.com/alexmorgan/campus-connect"
        },
        {
          "title": "Study Planner",
          "description": "A responsive planner for weekly coursework, with task grouping, due-date reminders, and a compact progress dashboard.",
          "project_url": "https://github.com/alexmorgan/study-planner"
        }
      ]
    }'::jsonb,
    'private'
  );

insert into public.website_publications (
  user_id, title, slug, visibility, theme, selected_sections,
  draft_content, published_snapshot, published_at
) values (
  '11111111-1111-4111-8111-111111111111',
  'Alex Morgan',
  'alex-morgan',
  'public',
  'modern',
  '["About me", "Experience", "Education", "Skills", "Selected projects", "Certifications", "Contact"]'::jsonb,
  '{
    "title": "Alex Morgan",
    "headline": "Software Engineering Student & Full-stack Developer",
    "about": "I build useful web products for students and small teams. My work sits across frontend and backend: typed React interfaces, SQL-backed APIs, and pages that stay readable on a phone. I care about accessible flows, maintainable code, and writing that a teammate can follow.",
    "aboutLinked": true,
    "theme": "modern",
    "enabled": ["About me", "Experience", "Education", "Skills", "Selected projects", "Certifications", "Contact"],
    "showFooter": true,
    "profile": {
      "skills": ["TypeScript", "React", "Next.js", "Node.js", "SQL", "PostgreSQL", "Git", "REST APIs"],
      "certifications": ["freeCodeCamp Responsive Web Design"],
      "email": "alex.morgan@example.com",
      "website_url": "https://alexmorgan.dev"
    },
    "experiences": [
      {
        "role": "Web Development Intern",
        "company": "Northstar Digital",
        "location": "Remote",
        "start_date": "06/2025",
        "end_date": "08/2025",
        "description": "Built reusable React components for a client dashboard, added TypeScript types to form flows, and paired with design to tighten keyboard navigation on checkout pages."
      },
      {
        "role": "Undergraduate Teaching Assistant",
        "company": "Chiang Mai University",
        "location": "Chiang Mai, Thailand",
        "start_date": "01/2026",
        "end_date": "Present",
        "description": "Led weekly lab sessions for an introductory web course, reviewed student projects for Git hygiene and readable UI, and wrote short guides for common debugging mistakes."
      }
    ],
    "education": [
      {
        "school": "Chiang Mai University",
        "degree": "Bachelor of Software Engineering",
        "field": "Software Engineering",
        "start_date": "2025",
        "end_date": "2029"
      }
    ],
    "projects": [
      {
        "title": "Campus Connect",
        "description": "A student community platform that lists campus events, club pages, and study spaces in one searchable feed.",
        "link": "https://github.com/alexmorgan/campus-connect"
      },
      {
        "title": "Study Planner",
        "description": "A responsive planner for weekly coursework, with task grouping, due-date reminders, and a compact progress dashboard.",
        "link": "https://github.com/alexmorgan/study-planner"
      },
      {
        "title": "Lab Queue",
        "description": "A Next.js booking board that lets students reserve lab benches and see remaining slots without emailing a coordinator.",
        "link": "https://github.com/alexmorgan/lab-queue"
      }
    ]
  }'::jsonb,
  '{
    "title": "Alex Morgan",
    "headline": "Software Engineering Student & Full-stack Developer",
    "about": "I build useful web products for students and small teams. My work sits across frontend and backend: typed React interfaces, SQL-backed APIs, and pages that stay readable on a phone. I care about accessible flows, maintainable code, and writing that a teammate can follow.",
    "aboutLinked": true,
    "theme": "modern",
    "enabled": ["About me", "Experience", "Education", "Skills", "Selected projects", "Certifications", "Contact"],
    "showFooter": true,
    "profile": {
      "skills": ["TypeScript", "React", "Next.js", "Node.js", "SQL", "PostgreSQL", "Git", "REST APIs"],
      "certifications": ["freeCodeCamp Responsive Web Design"],
      "email": "alex.morgan@example.com",
      "website_url": "https://alexmorgan.dev"
    },
    "experiences": [
      {
        "role": "Web Development Intern",
        "company": "Northstar Digital",
        "location": "Remote",
        "start_date": "06/2025",
        "end_date": "08/2025",
        "description": "Built reusable React components for a client dashboard, added TypeScript types to form flows, and paired with design to tighten keyboard navigation on checkout pages."
      },
      {
        "role": "Undergraduate Teaching Assistant",
        "company": "Chiang Mai University",
        "location": "Chiang Mai, Thailand",
        "start_date": "01/2026",
        "end_date": "Present",
        "description": "Led weekly lab sessions for an introductory web course, reviewed student projects for Git hygiene and readable UI, and wrote short guides for common debugging mistakes."
      }
    ],
    "education": [
      {
        "school": "Chiang Mai University",
        "degree": "Bachelor of Software Engineering",
        "field": "Software Engineering",
        "start_date": "2025",
        "end_date": "2029"
      }
    ],
    "projects": [
      {
        "title": "Campus Connect",
        "description": "A student community platform that lists campus events, club pages, and study spaces in one searchable feed.",
        "link": "https://github.com/alexmorgan/campus-connect"
      },
      {
        "title": "Study Planner",
        "description": "A responsive planner for weekly coursework, with task grouping, due-date reminders, and a compact progress dashboard.",
        "link": "https://github.com/alexmorgan/study-planner"
      },
      {
        "title": "Lab Queue",
        "description": "A Next.js booking board that lets students reserve lab benches and see remaining slots without emailing a coordinator.",
        "link": "https://github.com/alexmorgan/lab-queue"
      }
    ]
  }'::jsonb,
  now()
);
