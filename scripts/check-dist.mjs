import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const projectsDir = join(root, "src", "content", "projects");
const distDir = join(root, "dist");
const errors = [];

function expectFile(pathname, description) {
  const diskPath = join(distDir, ...pathname.split("/"));
  if (!existsSync(diskPath)) {
    errors.push(`missing ${description}: ${pathname}`);
  }
}

expectFile("index.html", "homepage");
expectFile("projects/index.html", "project archive");
expectFile("404.html", "404 page");
expectFile("sitemap.xml", "sitemap");

const featured = [];
const archive = readFileSync(join(distDir, "projects/index.html"), "utf8");
for (const filename of readdirSync(projectsDir).filter((name) =>
  name.endsWith(".mdx"),
)) {
  const source = readFileSync(join(projectsDir, filename), "utf8");
  const slug = source.match(/^slug:\s*["']([^"']+)["']/m)?.[1];
  if (slug) {
    const order = source.match(/^featuredOrder:\s*(\d+)/m)?.[1];
    if (order) featured.push([Number(order), slug]);
    if (!archive.includes("/projects/" + slug + "/"))
      errors.push("Missing archive entry " + slug);
    const page = join(distDir, "projects", slug, "index.html");
    if (existsSync(page)) {
      const html = readFileSync(page, "utf8");
      if (/^story:/m.test(source)) {
        const target =
          source.match(/^  target:\s*["']?(chapter-[12])/m)?.[1] ?? "chapter-2";
        if (
          !html.includes('href="#' + target + '"') ||
          !html.includes('id="' + target + '"')
        )
          errors.push("Broken story entry point for " + slug);
        const steps = [...html.matchAll(/data-step="([^"]+)"/g)];
        if (html.includes("data-gallery") && steps.length < 2)
          errors.push("Expected multiple gallery views for " + slug);
        for (const [, path] of html.matchAll(
          /href="(\/(?:assets|examples)\/[^"]+)"/g,
        ))
          expectFile(path, slug + " evidence");
      }
      const scene = html.match(/data-scene="([a-z]+)"/)?.[1];
      if (!scene || !html.includes("/miniatures/" + scene + ".webp"))
        errors.push("Missing scene or poster for " + slug);
      else expectFile("miniatures/" + scene + ".webp", slug + " poster");
    }
    expectFile(`projects/${slug}/index.html`, `project page '${slug}'`);
  }
}

const homepage = readFileSync(join(distDir, "index.html"), "utf8");
const sitemap = readFileSync(join(distDir, "sitemap.xml"), "utf8");
const experience = homepage.indexOf('id="experience"');
const contact = homepage.indexOf('id="contact"');
expectFile("resume.pdf", "résumé");
const redirects = readFileSync(join(distDir, "_redirects"), "utf8");
if (/^\s*\/resume\.pdf\s+/m.test(redirects))
  errors.push("The résumé download is shadowed by a Cloudflare redirect");
for (const section of [
  homepage.slice(experience, contact),
  homepage.slice(contact),
]) {
  if (!section.includes('href="/resume.pdf"'))
    errors.push("Missing résumé link in Experience or Contact");
}
if (
  experience < 0 ||
  contact < experience ||
  !homepage.includes('href="/#experience"')
)
  errors.push("Expected Experience navigation and a chapter before contact");
for (const [, slug] of homepage
  .slice(experience, contact)
  .matchAll(/href="\/projects\/([^/"]+)\/"/g))
  expectFile("projects/" + slug + "/index.html", "experience link");
let last = homepage.indexOf('id="work"');
for (const [, slug] of featured.sort(([a], [b]) => a - b)) {
  const pos = homepage.indexOf("/projects/" + slug + "/", last + 1);
  if (pos <= last || pos >= experience)
    errors.push("Missing or misplaced homepage chapter " + slug);
  last = pos;
}
if (!homepage.includes('<link rel="canonical"')) {
  errors.push("homepage is missing a canonical link");
}
if (!homepage.includes('type="application/ld+json"')) {
  errors.push("homepage is missing JSON-LD structured data");
}
if (
  !sitemap.includes("<urlset") ||
  !sitemap.includes("https://fahmiridho.me/")
) {
  errors.push(
    "sitemap does not contain a valid URL set for the production site",
  );
}

if (errors.length > 0) {
  console.error(`Distribution check failed with ${errors.length} issue(s):`);
  for (const error of errors) {
    console.error(`- ${error}`);
  }
  process.exitCode = 1;
} else {
  console.log(
    "Distribution check passed: core routes, project routes, canonical metadata, JSON-LD, and sitemap are present.",
  );
}
