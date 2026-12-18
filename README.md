# mote.zhi.moe

Official website for **Mote** (Go agent runtime) and **MoteBench** (native desktop workbench) — light only, by design.

Live at [mote.zhi.moe](https://mote.zhi.moe/).

## What's here

- **首页** (`/`) — interactive hero (Canvas mote field + real MoteBench screenshots), kernel orbit map, MoteBench workbench tour, interactive trust deck, integration tabs.
- **文档** (`/docs/`) — 12 hand-written guides with client-side search (`⌘K`), sticky TOC, mobile drawer, syntax highlighting and callouts.
- **Source** (`/source/`) — repo dossier, module explorer, build/verify instructions and release info.

No dark theme. The whole site is warm porcelain, ink and vermilion.

## Stack

- Hand-written static site generator in `scripts/build.mjs` (Node 20+, ESM).
- `esbuild` for TypeScript and CSS, `marked` + `shiki` for docs, self-hosted subsetted WOFF2 fonts.
- Zero runtime dependencies; tiny vanilla TypeScript in `src/`.
- Deployed to GitHub Pages by `.github/workflows/pages.yml`.

## Develop

```sh
npm install
npm run build        # -> dist/
npm run dev          # build + http://127.0.0.1:4173/
```

Other ports: `PORT=4174 node scripts/serve.mjs`.

## Structure

```text
content/
  site.mjs             site metadata, nav, docs groups
  code-samples.mjs     code windows for the home page
  docs/*.md            docs pages (frontmatter + markdown)
scripts/
  build.mjs            build pipeline: assets, HTML, docs, search index, sitemap, llms.txt
  layout.mjs           <head>, header, footer, shared SVG
  markdown.mjs         marked + shiki renderer, callouts, TOC, anchors
  build-fonts.mjs      subset WOFF2 fonts into public/assets/fonts
  serve.mjs            tiny static preview server
  templates/           home, docs and source templates
src/
  home.ts docs.ts source.ts shared.ts
  styles/              base.css + home.css / docs.css / source.css
public/                brand icons, screenshots (WebP), fonts, 404.css, og.png
```

## Editing

- Docs live in `content/docs/*.md`. Frontmatter: `title`, `description`, `group`, `en`, `updated`.
- Callouts use GitHub-style blockquotes: `> [!NOTE]`, `[!TIP]`, `[!WARNING]`, `[!IMPORTANT]`, `[!CAUTION]`.
- After changing notable headings or hero copy, refresh the subsetted display font:

  ```sh
  npm run build
  npm run fonts        # needs fonttools + brotli + pyftsubset available locally
  npm run build
  ```

  The fonts are committed under `public/assets/fonts/`, so deploys do not need Python or network access.
- Screenshots are real captures of the MoteBench interface (in-browser demo host) stored in `public/assets/shots/`.

## Deploy

Push to `main`; the workflow builds and publishes `dist/` to GitHub Pages with custom domain `mote.zhi.moe` (`CNAME` is written by the build and also kept in the artifact).

DNS: `CNAME mote → zhimoe.github.io` on `zhi.moe`.
