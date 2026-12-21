export const profile = {
  name: "Achmad Fahmi Ainur Ridho",
  shortName: "Achmad Fahmi Ainur Ridho",
  role: "Data Engineer",
  headline: "I build software and data systems that make work easier.",
  location: "Indonesia",
  email: "achmadridho.id@gmail.com",
  emailHref: "mailto:achmadridho.id@gmail.com",
  contactHref: "/#contact",
  summary:
    "I’m a Data Engineer. I build data pipelines that bring scattered records together for reporting.",
  links: [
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

export const experience = [
  {
    role: profile.role,
    period: "Current role",
    company: null,
    summary:
      "A team prototype explored how to combine and validate records from different systems.",
    projects: [
      {
        slug: "data-integration-overview",
        label: "See how data integration works",
      },
    ],
  },
  {
    role: "Software Engineer Intern",
    company: "PT Kaltim Prima Coal",
    period: "Jan – Apr 2026",
    projects: [
      { slug: "kpc-ideku-v3-dotnet-stabilization", label: "SQL tuning" },
      {
        slug: "kpc-power-automate-po-automation",
        label: "Workflow automation",
      },
    ],
  },
];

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
