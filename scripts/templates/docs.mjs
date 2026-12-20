import { SITE, DOC_GROUPS } from "../../content/site.mjs";
import { esc, sparkSvg } from "../layout.mjs";

function searchTrigger(label = "搜索文档") {
  return `<button class="docs-search-trigger" type="button" data-search-open aria-label="${esc(label)}">
    <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.6" cy="8.6" r="5.4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="m12.8 12.8 4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
    <span>${esc(label)}</span>
    <kbd class="mono">⌘K</kbd>
  </button>`;
}

function sidebar(activeSlug = "") {
  return `<aside class="docs-sidebar" id="docs-sidebar" aria-label="文档目录">
  <div class="sidebar-head">
    <span class="sidebar-title mono">MOTE DOCS</span>
    <button class="sidebar-close" type="button" data-sidebar-close aria-label="关闭目录">×</button>
  </div>
  <div class="sidebar-search">${searchTrigger()}</div>
  ${DOC_GROUPS.map(
    (g) => `<div class="sidebar-group">
    <p class="sidebar-group-title mono">${esc(g.label)} <span>${esc(g.en)}</span></p>
    <ul>
      ${g.items
        .map(
          (it) =>
            `<li><a href="${it.href}" class="${it.slug === activeSlug ? "is-active" : ""}"${
              it.slug === activeSlug ? ' aria-current="page"' : ""
            }>${esc(it.title)}${it.slug === activeSlug ? '<span class="sl-dot" aria-hidden="true"></span>' : ""}</a></li>`,
        )
        .join("")}
    </ul>
  </div>`,
  ).join("")}
  <div class="sidebar-foot">
    <a href="/source/" class="sidebar-source">Source <span aria-hidden="true">↗</span></a>
    <p class="mono">MOTE ${SITE.moteVersion} · MOTEBENCH ${SITE.benchVersion}</p>
  </div>
</aside>`;
}

export function searchModal() {
  return `<div class="search-modal" id="search-modal" hidden>
  <div class="search-backdrop" data-search-close></div>
  <div class="search-dialog" role="dialog" aria-modal="true" aria-labelledby="search-title">
    <h2 id="search-title" class="sr-only">搜索文档</h2>
    <div class="search-head">
      <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.6" cy="8.6" r="5.4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="m12.8 12.8 4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
      <input id="search-input" type="search" placeholder="搜索文档、命令与概念…" autocomplete="off" spellcheck="false" aria-label="搜索文档" aria-controls="search-results">
      <kbd class="mono">ESC</kbd>
    </div>
    <div class="search-results" id="search-results" role="listbox" aria-label="搜索结果">
      <div class="search-empty"><span class="se-icon">${sparkSvg()}</span><p>输入关键词，在全部文档中搜索</p><small class="mono">例如：沙箱 · /rewind · MCP · Idempotency-Key</small></div>
    </div>
    <div class="search-foot mono"><span><kbd>↑</kbd><kbd>↓</kbd> 选择</span><span><kbd>↵</kbd> 打开</span><span><kbd>ESC</kbd> 关闭</span><span class="search-count" id="search-count">MOTE DOCS</span></div>
  </div>
</div>`;
}

export function docsHomeBody(pages) {
  const bySlug = Object.fromEntries(pages.map((p) => [p.slug, p]));
  const entryCards = [
    {
      num: "01",
      en: "MOTEBENCH",
      title: "我想用桌面工作台",
      desc: "多标签会话、Git 与编辑器、PTY 终端、自动化与托盘常驻。先读 MoteBench 指南，或直接看快捷键。",
      href: "/docs/desktop/",
      cta: "打开 MoteBench 指南",
    },
    {
      num: "02",
      en: "MOTE IN TERMINAL",
      title: "我想在终端里开工",
      desc: "从登录模型、跑通第一次对话，到 /plan、/rewind、子代理工作树与 OSC 7501 状态协议。",
      href: "/docs/quickstart/",
      cta: "从快速开始出发",
    },
    {
      num: "03",
      en: "BUILD WITH MOTE",
      title: "我想接入自己的产品",
      desc: "HTTP + SSE/WS 服务、Go / Python / TypeScript SDK、ACP/RPC、多租户网关与独立插件运行时。",
      href: "/docs/sdk/",
      cta: "查看 SDK 与 API",
    },
  ];

  const directory = DOC_GROUPS.map(
    (g) => `<div class="docs-dir-group">
      <div class="docs-dir-head"><span class="mono">${esc(g.en)}</span><h3>${esc(g.label)}</h3></div>
      <div class="docs-dir-list">
        ${g.items
          .filter((it) => it.slug)
          .map((it) => {
            const p = bySlug[it.slug];
            return `<a class="docs-dir-item" href="${it.href}">
              <span class="ddi-title">${esc(it.title)}<span aria-hidden="true">→</span></span>
              <span class="ddi-desc">${esc(p?.description || "")}</span>
            </a>`;
          })
          .join("")}
      </div>
    </div>`,
  ).join("");

  return `<main id="main" class="docs-main docs-home">
  <section class="docs-hero docs-hero--home">
    <div class="container">
      <nav class="breadcrumbs mono" aria-label="面包屑"><a href="/">首页</a><span>/</span><span>文档</span></nav>
      <div class="docs-home-hero-grid">
        <div>
          <span class="kicker">DOCS / 文档 <em>READ, BUILD, SHIP</em></span>
          <h1 class="docs-home-title">把一粒微尘，<br>用到<em class="serif">极致。</em></h1>
          <p class="docs-home-lede">这里是一本写给开发者的完整手册：从桌面工作台到终端 TUI，从配置与沙箱到 HTTP API、SDK 和多租户网关。每一页都对应真实可运行的行为。</p>
        </div>
        <div class="docs-home-search">
          <button class="docs-big-search" type="button" data-search-open>
            <span class="dbs-icon" aria-hidden="true"><svg viewBox="0 0 20 20"><circle cx="8.6" cy="8.6" r="5.4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="m12.8 12.8 4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></span>
            <span class="dbs-text"><strong>搜索文档</strong><small>命令、配置项、API 与概念</small></span>
            <kbd class="mono">⌘K</kbd>
          </button>
          <div class="docs-versions mono"><span><i class="dot dot-red"></i>MOTE ${SITE.moteVersion}</span><span>MOTEBENCH ${SITE.benchVersion}</span><span>GO ${SITE.goVersion}+</span></div>
        </div>
      </div>
    </div>
  </section>

  <section class="docs-home-body">
    <div class="container">
      <div class="docs-entries">
        ${entryCards
          .map(
            (c) => `<a class="docs-entry" href="${c.href}">
          <div class="de-top mono"><span>${c.num}</span><span>${c.en}</span></div>
          <h2>${esc(c.title)}</h2>
          <p>${esc(c.desc)}</p>
          <span class="de-cta">${esc(c.cta)} <span aria-hidden="true">→</span></span>
        </a>`,
          )
          .join("")}
      </div>

      <div class="docs-directory">
        <div class="docs-dir-intro">
          <span class="kicker">INDEX / 全部文档</span>
          <h2>按主题浏览</h2>
          <p>找不到方向？从上面的三个入口出发，或者直接按主题翻阅。</p>
        </div>
        <div class="docs-dir-groups">${directory}</div>
      </div>

      <div class="docs-home-foot">
        <div class="dhf-card">
          <span class="mono">[ SOURCE ]</span>
          <h3>想看实现？</h3>
          <p>Mote 的源码在 GitHub 公开。去 Source 页面看仓库结构、构建方式与工程数据。</p>
          <a class="link-arrow" href="/source/">打开 Source 导览 <span aria-hidden="true">→</span></a>
        </div>
        <div class="dhf-card dhf-card--red">
          <span class="mono">[ RELEASE ]</span>
          <h3>Mote ${SITE.moteVersion} · MoteBench ${SITE.benchVersion}</h3>
          <p>Mote 的 macOS arm64、Linux amd64 与 Windows amd64 二进制与校验和已发布；MoteBench 2.2.0 同步发布 macOS DMG 与 Windows NSIS 安装包（私有仓库 Release）。</p>
          <a class="link-arrow" href="${SITE.latestRelease}" target="_blank" rel="noreferrer">前往 GitHub Releases <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </div>
  </section>
  ${searchModal()}
</main>`;
}

export function docsPageBody({ page, html, toc, prev, next }) {
  const tocHtml = toc
    .map(
      (t) =>
        `<li class="toc-item toc-depth-${t.depth}"><a href="#${esc(t.id)}" data-toc-link="${esc(t.id)}">${esc(t.text)}</a></li>`,
    )
    .join("");
  const pager = `<nav class="doc-pager" aria-label="上一篇与下一篇">
    ${
      prev
        ? `<a class="pager-card pager-prev" href="${prev.href}"><span class="mono">← 上一篇</span><strong>${esc(prev.title)}</strong></a>`
        : `<a class="pager-card pager-prev" href="/docs/"><span class="mono">← 返回</span><strong>文档首页</strong></a>`
    }
    ${
      next
        ? `<a class="pager-card pager-next" href="${next.href}"><span class="mono">下一篇 →</span><strong>${esc(next.title)}</strong></a>`
        : `<a class="pager-card pager-next" href="/source/"><span class="mono">继续 →</span><strong>Source 导览</strong></a>`
    }
  </nav>`;

  return `<main id="main" class="docs-main docs-page">
  <div class="docs-hero docs-hero--page">
    <div class="container">
      <nav class="breadcrumbs mono" aria-label="面包屑"><a href="/">首页</a><span>/</span><a href="/docs/">文档</a><span>/</span><span>${esc(page.group)}</span></nav>
      <div class="docs-title-row">
        <div class="docs-title-copy">
          <span class="docs-en mono">${esc(page.en || page.group)}</span>
          <h1>${esc(page.title)}</h1>
          <p>${esc(page.description)}</p>
        </div>
        <div class="docs-title-side">
          ${searchTrigger()}
          <div class="docs-meta mono"><span>更新 ${esc(page.updated)}</span><span>约 ${page.readingTime} 分钟</span></div>
        </div>
      </div>
    </div>
  </div>

  <div class="container docs-layout">
    ${sidebar(page.slug)}
    <div class="docs-backdrop" data-docs-backdrop hidden></div>
    <article class="doc-article">
      <div class="doc-mobile-bar">
        <button class="doc-mobile-btn" type="button" data-sidebar-toggle aria-label="打开文档目录"><span aria-hidden="true">☰</span> 目录</button>
        <button class="doc-mobile-btn" type="button" data-search-open><span aria-hidden="true">⌕</span> 搜索</button>
      </div>
      ${
        toc.length
          ? `<details class="doc-mobile-toc"><summary><span class="mono">ON THIS PAGE</span> 本页目录</summary><ol>${tocHtml}</ol></details>`
          : ""
      }
      <div class="doc-content">${html}</div>
      ${pager}
      <div class="doc-foot">
        <span class="mono">MOTE ${SITE.moteVersion} · ${esc(page.en || "DOCS")}</span>
        <span>发现错误？<a href="${SITE.github}/issues" target="_blank" rel="noreferrer">到 GitHub 提 Issue <span aria-hidden="true">↗</span></a></span>
      </div>
    </article>
    <aside class="doc-toc" aria-label="本页目录">
      <div class="toc-sticky">
        <span class="toc-title mono">本页目录 / ON THIS PAGE</span>
        <ol>${tocHtml}</ol>
        <a class="toc-top mono" href="#main">↑ 回到顶部</a>
      </div>
    </aside>
  </div>
  ${searchModal()}
</main>`;
}
