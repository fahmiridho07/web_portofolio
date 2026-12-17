export const profile = {
  name: "Achmad Fahmi Ainur Ridho",
  shortName: "Achmad Fahmi Ainur Ridho",
  role: "Data Engineer",
  location: "Indonesia",
  email: "achmadridho.id@gmail.com",
  emailHref: "mailto:achmadridho.id@gmail.com",
  contactHref: "/#contact",
  resumeRequestHref:
    "mailto:achmadridho.id@gmail.com?subject=Resume%20request%20-%20Achmad%20Fahmi%20Ainur%20Ridho",
  resumePdfHref: "/resume.pdf",
  headline: "I build software and data systems.",
  summary:
    "I build software and data systems. I currently work as a Data Engineer.",
  links: [
    {
      label: "Email",
      href: "mailto:achmadridho.id@gmail.com",
    },
    {
      label: "LinkedIn",
      href: "https://id.linkedin.com/in/fahmiridho",
    },
    {
      label: "GitHub",
      href: "https://github.com/fahmiridho07",
    },
  ],
};

export const projectCategoryIds = [
  "machine-learning-data-science",
  "optimization-operations-research",
  "software-engineering-devops",
  "analytics-business-intelligence",
  "data-engineering",
] as const;

export const projectCategories = [
  {
    id: projectCategoryIds[0],
    title: "Machine learning",
    intro:
      "Classification, forecasting, data preparation, and model evaluation.",
    logo: "/assets/logos/scikitlearn.svg",
  },
  {
    id: projectCategoryIds[1],
    title: "Optimization",
    intro: "Optimization and route planning for operational constraints.",
    logo: "/assets/logos/route.svg",
  },
  {
    id: projectCategoryIds[2],
    title: "Software & automation",
    intro:
      "Apps, APIs, workflow automation, deployment pipelines, and monitoring.",
    logo: "/assets/logos/devops.svg",
  },
  {
    id: projectCategoryIds[3],
    title: "Analytics",
    intro: "Dashboards, KPI mapping, and business aligned data storytelling.",
    logo: "/assets/logos/bi.svg",
  },
  {
    id: projectCategoryIds[4],
    title: "Data engineering",
    intro: "Data pipelines, modeling and orchestration.",
    logo: "/assets/logos/bi.svg",
  },
];
