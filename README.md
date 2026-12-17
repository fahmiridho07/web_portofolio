# fahmiridho.me

![Astro](https://img.shields.io/badge/Astro-6-16181d?style=flat-square&logo=astro)
![TypeScript](https://img.shields.io/badge/TypeScript-6-16181d?style=flat-square&logo=typescript&logoColor=white)
![Zero JS Frameworks](https://img.shields.io/badge/Client_Runtime-Vanilla-c92e3e?style=flat-square)

Personal portfolio of **Achmad Fahmi Ainur Ridho**, a Data Engineer building software and data systems.

[Live portfolio](https://fahmiridho.me)

## Little Worlds

Warm paper, ink, orange, Fraunces and Inter frame a portrait and a series of miniature project scenes. Native scroll takes the computer from the hero into a dashboard, follows a route through town and sends a letter through a printer. The envelope closes the story. Keep text, navigation and links in HTML so they work independently of the artwork.

- Astro renders the complete page with WebP posters. On supported devices, Motion.astro loads Three.js at the first interaction on the homepage or a visible case introduction. Homepage deep links and restored scroll positions activate immediately. Reduced motion, data saving, low memory and unavailable WebGL retain the static artwork.
- The studio in `src/lib/miniatures/studio.js` builds meshes. The engine maps scroll position to reversible poses, plays case intros and releases resources when the document is discarded. Avoid continuous rendering and scroll interception.
- Keep global type and motion layout in `src/styles/global.css` and route styles and static fallbacks in `src/styles/portfolio.css`.

## Add a project

1. Copy `docs/project-template.mdx` into `src/content/projects/`. Use a unique slug and a category from `src/data/profile.ts`. Check public wording and evidence before publishing.
2. Optionally supply `displayTitle` and `shortDescription`. Full title and summary are the defaults.
3. Omit `scene` for the category default or choose `computer`, `town`, `machine`, `software`, `classifier` or `pipeline`. Data engineering defaults to pipeline. New scene families need a studio factory, a registry entry and a matching WebP under `public/miniatures/`.
4. Set a unique positive `featuredOrder` for a homepage chapter. The first two also appear in the hero. Omit the field for archive-only projects. Test filtered Back navigation, mobile, keyboard and reduced motion after running validation.

## Stack

```txt
Astro 6 · TypeScript · Tailwind CSS 4 (tokens layer only) · MDX
Fraunces Variable + Inter (self-hosted, preloaded)
sharp for the image pipeline · Cloudflare Pages
```

## Routes

```txt
/                   Hero, selected work, contact
/projects/          Filterable archive of all case studies
/projects/[slug]/   Case study, evidence and related work
/404                Missing page recovery
/mypdf/             Local PDF tools
```

## Interactive demos

The Fraud Detection project links directly to [the interactive playground](https://demo.fahmiridho.me/fraud-detection/) and [its research notes](https://demo.fahmiridho.me/fraud-detection/research/). Demo URLs are optional project frontmatter; other projects retain their existing actions.

Active Fraud Detection figures come from a source-hashed research summary in `src/data/fraud-research.json`, shared with the demo at build time. `npm run research:check` verifies its checksum and the case-study metadata. Regenerate it with the demo repository exporter when research artifacts change. Earlier paper evidence is preserved in a labelled archive inside the case study.

## Homepage performance

The browser handles page navigation with native view transitions where supported. The initial page renders HTML and WebP artwork without initializing WebGL. Animated chapters measure their layout on resize, before any per-frame style writes.

The homepage uses the same Fraunces typeface at weight 400 with its variable optical-size axis. To refresh the two WOFF2 files after updating Fontsource, use FontTools with Brotli support. Run `fonttools varLib.instancer node_modules/@fontsource-variable/fraunces/files/fraunces-latin-opsz-normal.woff2 wght=400 -o src/assets/home-fonts/fraunces-400-normal.woff2` and repeat with `italic` in both filenames. Keep the upstream license alongside the fonts.

CI runs three cold mobile tests per URL. `node scripts/check-home-performance.mjs` checks each homepage result in `.lighthouseci` against the 90-point budget and reports LCP, TBT and CLS.

## Develop

```bash
npm install
npm run dev        # dev server
npm run validate   # content check + astro check + production build + dist check
npm run format     # prettier
```

## Author

**Achmad Fahmi Ainur Ridho** — Data Engineer
[LinkedIn](https://id.linkedin.com/in/fahmiridho) · [GitHub](https://github.com/fahmiridho07)
