import { SITE, NAV } from "../content/site.mjs";

export const esc = (s = "") =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export const sparkSvg = (cls = "") => `
<svg class="spark-icon ${cls}" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
  <path d="M32 2c3.2 18.6 11.2 26.6 30 30-18.8 3.4-26.8 11.4-30 30-3.2-18.6-11.2-26.6-30-30C20.8 28.6 28.8 20.6 32 2Z" fill="currentColor"/>
</svg>`;

export const orbitMarkSvg = (cls = "") => `
<svg class="${cls}" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
  <circle cx="16" cy="16" r="13.5" fill="none" stroke="currentColor" stroke-opacity=".28" stroke-width="1"/>
  <ellipse cx="16" cy="16" rx="14.5" ry="6.4" fill="none" stroke="currentColor" stroke-opacity=".45" stroke-width="1" transform="rotate(-24 16 16)"/>
  <circle cx="16" cy="16" r="6.6" fill="currentColor"/>
  <path d="M16 10.9c.7 3.9 2.2 5.4 6.1 6.1-3.9.7-5.4 2.2-6.1 6.1-.7-3.9-2.2-5.4-6.1-6.1 3.9-.7 5.4-2.2 6.1-6.1Z" fill="#fff"/>
</svg>`;

export function head({
  title,
  description,
  path = "/",
  page = "home",
  css,
  js,
  ogImage = "/assets/og.png",
  type = "website",
  noindex = false,
  preload = [],
  extraScripts = "",
  jsonLd = null,
}) {
  const canonical = `${SITE.url}${path}`;
  const fullTitle = title === SITE.title ? title : `${title} · Mote`;
  const fontPreloads = preload
    .map(
      (f) =>
        `<link rel="preload" href="/assets/fonts/${f}" as="font" type="font/woff2" crossorigin>`,
    )
    .join("\n  ");
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="color-scheme" content="light only">
  <meta name="theme-color" content="#f3efe6">
  <title>${esc(fullTitle)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${esc(canonical)}">
  ${noindex ? '<meta name="robots" content="noindex">' : ""}
  <meta property="og:type" content="${type}">
  <meta property="og:site_name" content="Mote">
  <meta property="og:locale" content="zh_CN">
  <meta property="og:title" content="${esc(fullTitle)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(canonical)}">
  <meta property="og:image" content="${SITE.url}${esc(ogImage)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(fullTitle)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${SITE.url}${esc(ogImage)}">
  <link rel="icon" type="image/png" sizes="64x64" href="/assets/brand/favicon-64.png">
  <link rel="icon" type="image/png" sizes="512x512" href="/assets/brand/icon-512.png">
  <link rel="apple-touch-icon" href="/assets/brand/apple-touch-icon.png">
  <link rel="alternate" type="text/plain" href="/llms.txt" title="LLM-friendly site overview">
  ${fontPreloads}
  <link rel="stylesheet" href="${css}">
  <script>document.documentElement.classList.add('js');</script>
  ${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ""}
  ${extraScripts}
  <script type="module" src="${js}"></script>
</head>`;
}

export function header(active = "home") {
  const links = NAV.map(
    (n) =>
      `<a class="nav-link${n.id === active ? " is-active" : ""}" href="${n.href}"${
        n.id === active ? ' aria-current="page"' : ""
      }><sup>${n.index}</sup><span>${n.label}</span></a>`,
  ).join("\n        ");
  const mobileLinks = NAV.map(
    (n) =>
      `<a class="mobile-link${n.id === active ? " is-active" : ""}" href="${n.href}"${
        n.id === active ? ' aria-current="page"' : ""
      }><span class="ml-index">${n.index}</span><span class="ml-label">${n.label}</span><span class="ml-arrow" aria-hidden="true">→</span></a>`,
  ).join("\n        ");
  return `
<a class="skip-link" href="#main">跳到正文</a>
<div class="scroll-progress" aria-hidden="true"><i></i></div>
<header class="site-header" data-header>
  <div class="header-inner">
    <a class="brand" href="/" aria-label="Mote 首页">
      <img class="brand-mark" src="/assets/brand/mark-96.png" width="36" height="36" alt="">
      <span class="brand-name">mote</span>
      <span class="brand-slash" aria-hidden="true">/</span>
      <span class="brand-sub">MoteBench</span>
    </a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="打开菜单">
      <span class="nav-toggle-label">菜单</span>
      <span class="nav-toggle-bars" aria-hidden="true"><i></i><i></i></span>
    </button>
    <nav class="site-menu" aria-label="主导航">
        ${links}
    </nav>
  </div>
</header>
<div class="mobile-menu" id="mobile-menu" aria-hidden="true">
  <div class="mobile-menu-inner">
    <p class="mobile-menu-kicker mono">MOTE × MOTEBENCH — NAVIGATION</p>
    <nav class="mobile-links" aria-label="移动端导航">
        ${mobileLinks}
    </nav>
    <div class="mobile-menu-foot mono">
      <span>MOTE ${SITE.moteVersion} · MOTEBENCH ${SITE.benchVersion}</span>
      <span>mote.zhi.moe</span>
    </div>
  </div>
</div>`;
}

export function footer() {
  const year = new Date().getFullYear();
  return `
<footer class="site-footer">
  <div class="container footer-inner">
    <div class="footer-top">
      <div class="footer-brand">
        <a class="brand" href="/" aria-label="Mote 首页">
          <img class="brand-mark" src="/assets/brand/mark-96.png" width="38" height="38" alt="">
          <span class="brand-name">mote</span>
          <span class="brand-slash" aria-hidden="true">/</span>
          <span class="brand-sub">MoteBench</span>
        </a>
        <p class="footer-tagline">一粒微尘，一整个工作台。<br>同一颗内核，落在终端、桌面与你的产品里。</p>
        <span class="footer-light mono"><i aria-hidden="true"></i>ONLY LIGHT · 本站没有深色模式</span>
      </div>
      <div class="footer-cols">
        <div class="footer-col">
          <h3 class="mono">产品 / PRODUCT</h3>
          <a href="/#kernel">Mote 内核</a>
          <a href="/#workbench">MoteBench 工作台</a>
          <a href="/#trust">边界与安全</a>
          <a href="/#surfaces">接入形态</a>
        </div>
        <div class="footer-col">
          <h3 class="mono">文档 / DOCS</h3>
          <a href="/docs/quickstart/">快速开始</a>
          <a href="/docs/desktop/">MoteBench 指南</a>
          <a href="/docs/tui/">终端 TUI</a>
          <a href="/docs/configuration/">配置与沙箱</a>
        </div>
        <div class="footer-col">
          <h3 class="mono">源码 / SOURCE</h3>
          <a href="${SITE.github}" target="_blank" rel="noreferrer">GitHub · zhimoe/mote <span aria-hidden="true">↗</span></a>
          <a href="${SITE.releases}" target="_blank" rel="noreferrer">Releases · v${SITE.moteVersion} <span aria-hidden="true">↗</span></a>
          <a href="/source/">源码导览</a>
          <a href="/docs/faq/">常见问题</a>
        </div>
      </div>
    </div>
    <div class="footer-bottom mono">
      <span>© ${year} MOTE × MOTEBENCH</span>
      <span class="footer-bottom-mid">${sparkSvg("footer-spark")} mote.zhi.moe</span>
      <a href="#top" class="back-top">回到顶部 <span aria-hidden="true">↑</span></a>
    </div>
  </div>
</footer>`;
}

export function windowBar(title = "MoteBench — aurora", meta = "macOS · 1.0") {
  return `<div class="window-bar">
  <span class="window-lights" aria-hidden="true"><i></i><i></i><i></i></span>
  <span class="window-title">${esc(title)}</span>
  <span class="window-meta mono">${esc(meta)}</span>
</div>`;
}
