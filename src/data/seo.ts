export const siteBrand = "Achmad Fahmi Ainur Ridho";

export const defaultOg = {
  imagePath: "/ridho-portfolio.png",
  imageWidth: 1200,
  imageHeight: 630,
  imageAlt:
    "Ridho, Data Engineer, between a miniature computer and a town at sunset.",
  locale: "en_US",
  type: "website" as const,
};

export const personEntity = {
  alternateNames: ["fahmiridho", "Fahmi Ridho"],
  imagePath: "/assets/profile/profile_avatar-160.webp",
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
    title: "Achmad Fahmi Ainur Ridho | Software & Data Engineering",
    description:
      "Explore Ridho’s software and data engineering projects, from analytics and route optimization to workflow automation.",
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
      "Project archive by Achmad Fahmi Ainur Ridho covering machine learning, production software engineering, decision support, and business analytics.",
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
