# fahmiridho.me

![Astro](https://img.shields.io/badge/Astro-6-16181d?style=flat-square&logo=astro)
![TypeScript](https://img.shields.io/badge/TypeScript-6-16181d?style=flat-square&logo=typescript&logoColor=white)
![Zero JS Frameworks](https://img.shields.io/badge/Client_Runtime-Vanilla-c92e3e?style=flat-square)

Personal portfolio of **Achmad Fahmi Ainur Ridho**, a Data Engineer building software and data systems.

[Live portfolio](https://fahmiridho.me)

## Signature Specs

Vermilion pixel glasses, warm paper and the handwritten name frame Ridho’s portrait. Native scroll changes the weather at the bus stop, stacks three course books as grades arrive, builds a dashboard, follows a route through town and sends a letter through a printer. The desk miniature remains available in the studio catalog. Keep text, navigation and links in HTML so they work independently of the artwork.

- Astro renders the complete page with WebP posters. The homepage prepares 3D during hero reading time on supported desktop browsers. Case introductions wait for interaction. Homepage deep links and restored scroll positions activate immediately. Reduced motion, data saving, low memory and unavailable WebGL retain the static artwork.
- The studio in `src/lib/miniatures/studio.js` builds meshes. The engine maps scroll position to reversible poses, plays case intros and releases resources when the document is discarded. Avoid continuous rendering and scroll interception.
- Keep global type and motion layout in `src/styles/global.css` and route styles and static fallbacks in `src/styles/portfolio.css`.

## Add a project

1. Copy `docs/project-template.mdx` into `src/content/projects/`. Use a unique slug and a category from `src/data/profile.ts`. Check public wording and evidence before publishing.
2. Optionally supply `displayTitle` and `shortDescription`. Full title and summary are the defaults.
3. Omit `scene` for the category default or choose `computer`, `town`, `machine`, `semester`, `software`, `classifier` or `pipeline`. Data engineering defaults to pipeline. New scene families need a studio factory, a registry entry and a matching WebP under `public/miniatures/`.
4. Set a unique positive `featuredOrder` for a homepage chapter. Choose the two featured hero links separately in `heroPins` in `src/pages/index.astro`. The left miniature moves into the first chapter. Omit the field for archive-only projects. Test filtered Back navigation, mobile, keyboard and reduced motion after running validation.

## Stack

```txt
Astro 6 · TypeScript · Tailwind CSS 4 (tokens layer only) · MDX
Plus Jakarta Sans + Caveat (self-hosted, preloaded)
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

The browser handles page navigation with native view transitions where supported. On browsers with OffscreenCanvas, homepage posters follow the same position, scale and roll as the 3D models from the first scroll. On desktop the worker starts after 1.1 seconds after page load on a visible tab or on earlier interaction. On mobile it starts on interaction. Both wait for a pause in scrolling to initialize WebGL.

The opening samples 30 views of the weather station from `public/miniatures/weather-flight.avif` while the worker starts. The sheet uses six columns of 224 px square tiles in row order. Render each tile with `weatherFlight(i / 29)` from `src/lib/miniatures/flight.js`, zero roll and the station centered at a scale of tile width divided by 6.47. Live motion applies roll and position. If the sheet is unavailable the original poster stays in use.

Browsers without canvas transfer use the same renderer on the main thread after scrolling pauses. The Little Weather Station case study loads its model when the visitor approaches or focuses the forecast controls. Animated chapters measure their layout on resize, before any per-frame style writes.

Plus Jakarta Sans and Caveat are self-hosted from Fontsource. The signature and captions use only weight 650. The static Caveat file preserves Latin coverage and default shaping. To refresh it, use FontTools to instantiate the Latin WOFF2 at wght=650 and subset with the original Unicode map and default layout features. Keep the upstream license alongside it. Keep the Latin WOFF2 imports in the layout and global stylesheet aligned so the browser reuses both preloads. The two transparent WebP portrait sizes share a 3:4 aspect ratio.

CI runs three cold mobile tests per URL. `node scripts/check-home-performance.mjs` checks every result in `.lighthouseci` against the 90-point budget, rejects incomplete sets, and reports homepage LCP, TBT, CLS and main-thread work.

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
