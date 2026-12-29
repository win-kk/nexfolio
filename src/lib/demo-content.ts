export const demoResumeDocument = {
  sections: ["Professional summary", "Experience", "Education", "Skills", "Projects"],
  includeContact: false,
  profile: {
    first_name: "Alex",
    last_name: "Morgan",
    headline: "Software Engineering Student | Full-stack Developer",
    email: "alex.morgan@example.com",
    location: "Chiang Mai, Thailand",
    website_url: "https://github.com",
    summary: "Software engineering student focused on building practical web applications. Interested in thoughtful product design, clean code, and using technology to solve real problems.",
    skills: ["TypeScript", "JavaScript", "React", "Next.js", "Java", "SQL", "Git", "Problem Solving"],
  },
  profileSnapshot: {
    name: "Alex Morgan",
    headline: "Software Engineering Student | Full-stack Developer",
    summary: "Software engineering student focused on building practical web applications.",
    skills: "TypeScript, JavaScript, React, Next.js, Java, SQL, Git, Problem Solving",
  },
  experiences: [
    {
      role: "Web Development Intern",
      company: "Northstar Digital",
      location: "Remote",
      start_date: "06/2025",
      end_date: "08/2025",
      description: "Built responsive interface components and collaborated with a small product team to improve usability across key pages.",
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
      description: "A student community platform prototype that makes campus resources and events easier to discover.",
      project_url: "https://github.com",
    },
  ],
};

export const demoPortfolioContent = {
  title: "Alex Morgan",
  headline: "Software Engineering Student & Full-stack Developer",
  about: "I enjoy turning ideas into useful digital products. I work across frontend and backend development, with a focus on accessible interfaces, maintainable code, and thoughtful user experiences.",
  theme: "modern",
  enabled: ["About me", "Experience", "Education", "Skills", "Selected projects", "Contact"],
  showFooter: true,
  profile: {
    skills: ["TypeScript", "React", "Next.js", "SQL", "Git"],
    certifications: [],
    email: "alex.morgan@example.com",
    website_url: "https://github.com",
  },
  experiences: demoResumeDocument.experiences,
  education: demoResumeDocument.education,
  projects: [
    {
      title: "Campus Connect",
      description: "A student community platform prototype designed to make campus resources and events easier to discover.",
      link: "https://github.com",
    },
    {
      title: "Study Planner",
      description: "A responsive study planning tool with task organization, progress tracking, and a clean dashboard.",
      link: "https://github.com",
    },
  ],
};
