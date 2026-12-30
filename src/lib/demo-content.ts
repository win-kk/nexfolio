export const demoResumeDocument = {
  sections: ["Professional summary", "Experience", "Education", "Skills", "Projects"],
  includeContact: false,
  profile: {
    first_name: "Alex",
    last_name: "Morgan",
    headline: "Software Engineering Student | Full-stack Developer",
    email: "alex.morgan@example.com",
    location: "Chiang Mai, Thailand",
    website_url: "https://alexmorgan.dev",
    summary:
      "Software engineering student who ships practical web products. Builds typed React and Next.js interfaces, writes SQL-backed APIs, and cares about accessible flows, clear writing, and maintainable code.",
    skills: [
      "TypeScript",
      "JavaScript",
      "React",
      "Next.js",
      "Node.js",
      "Java",
      "SQL",
      "PostgreSQL",
      "Git",
      "HTML",
      "CSS",
      "REST APIs",
      "Problem Solving",
    ],
  },
  profileSnapshot: {
    name: "Alex Morgan",
    headline: "Software Engineering Student | Full-stack Developer",
    summary:
      "Software engineering student who ships practical web products with TypeScript, React, Next.js, and SQL.",
    skills:
      "TypeScript, JavaScript, React, Next.js, Node.js, Java, SQL, PostgreSQL, Git, HTML, CSS, REST APIs, Problem Solving",
  },
  experiences: [
    {
      role: "Web Development Intern",
      company: "Northstar Digital",
      location: "Remote",
      start_date: "06/2025",
      end_date: "08/2025",
      description:
        "Built reusable React components for a client dashboard, added TypeScript types to form flows, and paired with design to tighten keyboard navigation on checkout pages.",
    },
    {
      role: "Undergraduate Teaching Assistant",
      company: "Chiang Mai University",
      location: "Chiang Mai, Thailand",
      start_date: "01/2026",
      end_date: "Present",
      description:
        "Led weekly lab sessions for an introductory web course, reviewed student projects for Git hygiene and readable UI, and wrote short guides for common debugging mistakes.",
    },
  ],
  education: [
    {
      school: "Chiang Mai University",
      degree: "Bachelor of Software Engineering",
      field: "Software Engineering",
      start_date: "2025",
      end_date: "2029",
    },
  ],
  projects: [
    {
      title: "Campus Connect",
      description:
        "A student community platform that lists campus events, club pages, and study spaces in one searchable feed. Built with Next.js, TypeScript, and PostgreSQL.",
      project_url: "https://github.com/alexmorgan/campus-connect",
    },
    {
      title: "Study Planner",
      description:
        "A responsive planner for weekly coursework, with task grouping, due-date reminders, and a compact progress dashboard.",
      project_url: "https://github.com/alexmorgan/study-planner",
    },
    {
      title: "Lab Queue",
      description:
        "A small Next.js booking board that lets students reserve lab benches and see remaining slots without emailing a coordinator.",
      project_url: "https://github.com/alexmorgan/lab-queue",
    },
  ],
};

export const demoPortfolioContent = {
  title: "Alex Morgan",
  headline: "Software Engineering Student & Full-stack Developer",
  about:
    "I build useful web products for students and small teams. My work sits across frontend and backend: typed React interfaces, SQL-backed APIs, and pages that stay readable on a phone. I care about accessible flows, maintainable code, and writing that a teammate can follow.",
  theme: "editorial",
  enabled: ["About me", "Experience", "Education", "Skills", "Selected projects", "Certifications", "Contact"],
  showFooter: true,
  profile: {
    skills: [
      "TypeScript",
      "React",
      "Next.js",
      "Node.js",
      "SQL",
      "PostgreSQL",
      "Git",
      "REST APIs",
    ],
    certifications: ["freeCodeCamp Responsive Web Design"],
    email: "alex.morgan@example.com",
    website_url: "https://alexmorgan.dev",
  },
  experiences: demoResumeDocument.experiences,
  education: demoResumeDocument.education,
  projects: [
    {
      title: "Campus Connect",
      description:
        "A student community platform that lists campus events, club pages, and study spaces in one searchable feed.",
      link: "https://github.com/alexmorgan/campus-connect",
    },
    {
      title: "Study Planner",
      description:
        "A responsive planner for weekly coursework, with task grouping, due-date reminders, and a compact progress dashboard.",
      link: "https://github.com/alexmorgan/study-planner",
    },
    {
      title: "Lab Queue",
      description:
        "A Next.js booking board that lets students reserve lab benches and see remaining slots without emailing a coordinator.",
      link: "https://github.com/alexmorgan/lab-queue",
    },
  ],
};
