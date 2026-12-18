export const siteBrand = "Achmad Fahmi Ainur Ridho";

export const defaultOg = {
  imagePath: "/ridho-portfolio.png",
  imageWidth: 1200,
  imageHeight: 630,
  imageAlt: "Ridho, Data Engineer, surrounded by miniature project scenes.",
  locale: "en_US",
  type: "website" as const,
};

export const personEntity = {
  alternateNames: ["fahmiridho", "Fahmi Ridho"],
  imagePath: "/assets/profile/ridho-hero-360.webp",
  description:
    "Achmad Fahmi Ainur Ridho builds software and data systems and works as a Data Engineer.",
  knowsAbout: [
    "Software Engineering",
    "Machine Learning",
    "Data Engineering",
    "Python",
    "ASP.NET Core",
    "SQL Server",
    "LightGBM",
    "Power BI",
    "Workflow Automation",
  ],
};

export const pageSeo = {
  home: {
    title: "Achmad Fahmi Ainur Ridho | Data Engineer",
    description:
      "Explore Ridho’s data engineering work. Follow course registrations and grades through a data warehouse, or see how a workflow catches missing documents.",
  },
  about: {
    title: "About",
    description:
      "Software and data engineering projects by Achmad Fahmi Ainur Ridho.",
    ogImagePath: "/assets/profile/profile_photo.webp",
    ogImageAlt: "Portrait of Achmad Fahmi Ainur Ridho",
  },
  projects: {
    title: "Projects",
    description:
      "Explore Ridho’s projects in data engineering, database performance, machine learning, optimization, automation and analytics.",
  },
  notFound: {
    title: "Page Not Found",
    description:
      "The page you requested is not available on the Achmad Fahmi Ainur Ridho portfolio site.",
    robots: "noindex, nofollow",
  },
} as const;

export function formatDocumentTitle(title: string): string {
  if (title.includes(siteBrand)) {
    return title;
  }

  return `${title} | ${siteBrand}`;
}
