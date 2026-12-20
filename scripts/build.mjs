import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { SITE, DOC_ORDER } from "../content/site.mjs";
import { CODE_SAMPLES } from "../content/code-samples.mjs";
import { head, header, footer, esc } from "./layout.mjs";
import { initHighlighter, renderMarkdown, codeWindow, htmlToText } from "./markdown.mjs";
import { homeBody } from "./templates/home.mjs";
import { docsHomeBody, docsPageBody } from "./templates/docs.mjs";
import { sourceBody } from "./templates/source.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const PUBLIC = path.join(ROOT, "public");
const DOCS_DIR = path.join(ROOT, "content", "docs");

const FONTS_HOME = [
  "noto-serif-sc-900.woff2",
  "instrument-serif-italic.woff2",
  "instrument-sans.woff2",
  "jetbrains-mono.woff2",
];
const FONTS_INNER = [
  "noto-serif-sc-700.woff2",
  "instrument-serif-regular.woff2",
  "instrument-sans.woff2",
  "jetbrains-mono.woff2",
];

function rimraf(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
}

function writeFile(rel, content) {
  const full = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content);
}

/* ----------------------------- Asset build ----------------------------- */

async function buildAssets() {
  const js = await build({
    entryPoints: {
      home: path.join(ROOT, "src/home.ts"),
      docs: path.join(ROOT, "src/docs.ts"),
      source: path.join(ROOT, "src/source.ts"),
    },
    bundle: true,
    format: "esm",
    splitting: true,
    minify: true,
    target: ["es2020", "safari15"],
    outdir: path.join(DIST, "assets/js"),
    entryNames: "[name]-[hash]",
    chunkNames: "chunk-[hash]",
    metafile: true,
    logLevel: "warning",
  });

  const css = await build({
    entryPoints: {
      home: path.join(ROOT, "src/styles/home.css"),
      docs: path.join(ROOT, "src/styles/docs.css"),
      source: path.join(ROOT, "src/styles/source.css"),
    },
    bundle: true,
    minify: true,
    outdir: path.join(DIST, "assets/css"),
    entryNames: "[name]-[hash]",
    external: ["/assets/*"],
    metafile: true,
    logLevel: "warning",
  });

  const map = {};
  const collect = (result, kind) => {
    for (const [outFile, meta] of Object.entries(result.metafile.outputs)) {
      if (!meta.entryPoint) continue;
      const base = path.basename(meta.entryPoint).replace(/\.[jt]s$/, "").replace(/\.css$/, "");
      map[`${kind}:${base}`] = "/" + path.relative(DIST, path.resolve(ROOT, outFile)).split(path.sep).join("/");
    }
  };
  collect(js, "js");
  collect(css, "css");
  return map;
}

/* ----------------------------- Docs loader ----------------------------- */

function parseFrontmatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { data: {}, body: raw };
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let val = line.slice(idx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    data[key] = val;
  }
  return { data, body: raw.slice(m[0].length) };
}

function readingTime(md) {
  const text = md.replace(/```[\s\S]*?```/g, " ").replace(/[#>*`|\-]/g, " ");
  const cjk = (text.match(/[一-鿿]/g) || []).length;
  const words = (text.replace(/[一-鿿]/g, " ").match(/[A-Za-z0-9_]+/g) || []).length;
  return Math.max(2, Math.round(cjk / 300 + words / 200));
}

function loadDocs() {
  const files = fs.readdirSync(DOCS_DIR).filter((f) => f.endsWith(".md"));
  const pages = files.map((file) => {
    const slug = file.replace(/\.md$/, "");
    const raw = fs.readFileSync(path.join(DOCS_DIR, file), "utf8");
    const { data, body } = parseFrontmatter(raw);
    return {
      slug,
      file,
      title: data.title || slug,
      description: data.description || "",
      group: data.group || "",
      en: data.en || "",
      updated: data.updated || "2026-12-20",
      body,
      readingTime: readingTime(body),
      href: `/docs/${slug}/`,
    };
  });
  pages.sort((a, b) => DOC_ORDER.indexOf(a.slug) - DOC_ORDER.indexOf(b.slug));
  const missing = DOC_ORDER.filter((slug) => !pages.some((p) => p.slug === slug));
  if (missing.length) console.warn("Missing docs pages:", missing.join(", "));
  return pages;
}

function buildSearchIndex(pages, renderedBySlug) {
  const entries = [];
  for (const p of pages) {
    const html = renderedBySlug[p.slug];
    const firstH2 = html.search(/<h2\s+id="/);
    const leadHtml = firstH2 === -1 ? html : html.slice(0, firstH2);
    entries.push({
      page: p.title,
      title: p.title,
      url: p.href,
      heading: "",
      text: htmlToText(leadHtml).slice(0, 1400),
    });
    const parts = html.split(/(?=<h2\s+id=")/);
    for (const part of parts) {
      const m = part.match(/^<h2\s+id="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/);
      if (!m) continue;
      entries.push({
        page: p.title,
        title: htmlToText(m[2].replace(/<a class="heading-anchor"[\s\S]*?<\/a>/g, "")),
        url: `${p.href}#${m[1]}`,
        heading: `${p.group} / ${p.title}`,
        text: htmlToText(part.slice(m[0].length)).slice(0, 2600),
      });
    }
  }
  return entries;
}

/* ----------------------------- Page wrappers ----------------------------- */

function fullPage({ headOpts, active, body }) {
  return `<!doctype html>
${head(headOpts)}
<body id="top" class="page-${headOpts.page}">
${header(active)}
${body}
${footer()}
</body>
</html>
`;
}

const HOME_JSONLD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: "Mote",
      url: `${SITE.url}/`,
      inLanguage: "zh-CN",
      description: SITE.description,
    },
    {
      "@type": "SoftwareApplication",
      name: "Mote",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "macOS, Linux, Windows",
      softwareVersion: SITE.moteVersion,
      url: `${SITE.github}`,
      description:
        "用 Go 写成的 Agent 运行时：TUI、headless CLI、HTTP/SSE/WS、ACP、JSON-RPC、SDK 与多租户网关。",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@type": "SoftwareApplication",
      name: "MoteBench",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "macOS, Windows",
      softwareVersion: SITE.benchVersion,
      description: "以 Mote 为内核的原生 Agent 桌面工作台。",
    },
  ],
};

function notFoundPage() {
  const year = new Date().getFullYear();
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light only">
  <meta name="theme-color" content="#f3efe6">
  <title>404 · 这粒微尘走丢了 · Mote</title>
  <meta name="robots" content="noindex">
  <link rel="icon" type="image/png" sizes="64x64" href="/assets/brand/favicon-64.png">
  <link rel="stylesheet" href="/assets/404.css">
</head>
<body class="nf">
  <div class="nf-noise" aria-hidden="true"></div>
  <header class="nf-head">
    <a class="nf-brand" href="/"><img src="/assets/brand/mark-96.png" width="40" height="40" alt=""><span>mote</span><i>/</i><span class="nf-brand-sub">MoteBench</span></a>
    <nav class="nf-nav" aria-label="主导航"><a href="/">首页</a><a href="/docs/">文档</a><a href="/source/">Source</a></nav>
  </header>
  <main class="nf-main">
    <div class="nf-sun" aria-hidden="true"></div>
    <div class="nf-orbit nf-orbit-a" aria-hidden="true"></div>
    <div class="nf-orbit nf-orbit-b" aria-hidden="true"></div>
    <div class="nf-inner">
      <span class="nf-kicker">404 / LOST IN ORBIT</span>
      <h1 class="nf-code serif">4<span class="nf-orb" aria-hidden="true">✦</span>4</h1>
      <h2>这粒微尘，飘出了轨道。</h2>
      <p>你要找的页面不存在，或者已经被合并进另一条分支。别担心，内核还在原地。</p>
      <div class="nf-actions">
        <a class="nf-btn nf-btn-red" href="/">回到首页 →</a>
        <a class="nf-btn" href="/docs/">翻开文档</a>
      </div>
      <nav class="nf-links" aria-label="常用入口">
        <a href="/#workbench">MoteBench 工作台</a><span>✦</span><a href="/docs/quickstart/">快速开始</a><span>✦</span><a href="/source/">Source 导览</a>
      </nav>
    </div>
  </main>
  <footer class="nf-foot"><span>© ${year} MOTE × MOTEBENCH</span><span>ONLY LIGHT · mote.zhi.moe</span></footer>
</body>
</html>
`;
}

/* ----------------------------- Main ----------------------------- */

async function main() {
  const t0 = Date.now();
  rimraf(DIST);
  fs.mkdirSync(DIST, { recursive: true });
  fs.cpSync(PUBLIC, DIST, { recursive: true });

  await initHighlighter();
  const assets = await buildAssets();

  /* ---------- Home ---------- */
  const codePanes = CODE_SAMPLES.map((s) => ({
    id: s.id,
    tab: s.tab,
    sub: s.sub,
    note: s.note,
    html: codeWindow({ code: s.code, lang: s.lang, title: s.title, meta: s.meta }),
  }));

  const homeHtml = fullPage({
    headOpts: {
      title: SITE.title,
      description: SITE.description,
      path: "/",
      page: "home",
      css: assets["css:home"],
      js: assets["js:home"],
      preload: FONTS_HOME,
      jsonLd: HOME_JSONLD,
    },
    active: "home",
    body: homeBody({ codePanes }),
  });
  writeFile("index.html", homeHtml);

  /* ---------- Source ---------- */
  const sourceHtml = fullPage({
    headOpts: {
      title: "Source · 源码导览",
      description:
        "Mote 源码导览：61,624 行 Go（19,107 行测试）、293 个 Go 文件、10 个核心模块、两座仓库、从源码构建与发布验证。",
      path: "/source/",
      page: "source",
      css: assets["css:source"],
      js: assets["js:source"],
      preload: FONTS_INNER,
    },
    active: "source",
    body: sourceBody({
      codeBuild: codeWindow({
        lang: "bash",
        title: "build-mote.sh",
        meta: "GO 1.27+",
        code: `git clone https://github.com/zhimoe/mote.git
cd mote

go build -o bin/mote ./cmd/mote
go build -o bin/mote-server ./cmd/mote-server
go build -o bin/mote-gateway ./cmd/mote-gateway

./bin/mote login
./bin/mote doctor
./bin/mote serve --port 4096`,
      }),
      codeBench: codeWindow({
        lang: "bash",
        title: "build-mote-bench.sh",
        meta: "NODE 20+ · MYGO",
        code: `# 需要 Go 1.27+、Node.js 20+、Git 与 MoteBench 仓库访问权限
./scripts/package-runtime.sh --os darwin --arch arm64
(cd webapp && npm install && npm run build)

./scripts/build-macos.sh          # MoteBench.app + DMG
./scripts/build-windows-amd64.sh  # MoteBench.exe + NSIS 安装包

# 开发运行
MOTE_BENCH_MOTE=/abs/path/to/mote/bin/mote go run .`,
      }),
      codeVerify: codeWindow({
        lang: "bash",
        title: "verify.sh",
        meta: "CI · LINUX + WINDOWS",
        code: `# Go 单元测试、竞态与静态检查
go test ./...
go vet ./...

# 脚本单测与文档引用校验
python3 -B -m unittest discover -s scripts
for doc in README.md docs/*.md docs/plans/*.md; do
  python3 scripts/verify-refs.py "$doc" || exit 1
done`,
      }),
    }),
  });
  writeFile("source/index.html", sourceHtml);

  /* ---------- Docs ---------- */
  const pages = loadDocs();
  const renderedBySlug = {};
  const tocBySlug = {};
  for (const page of pages) {
    const { html, toc } = renderMarkdown(page.body);
    renderedBySlug[page.slug] = html;
    tocBySlug[page.slug] = toc;
  }

  const docsHomeHtml = fullPage({
    headOpts: {
      title: "文档 · 把一粒微尘用到极致",
      description:
        "Mote 与 MoteBench 完整文档：快速开始、桌面工作台、终端 TUI、配置与沙箱、HTTP API、Go/Python SDK、多租户网关与架构。",
      path: "/docs/",
      page: "docs",
      css: assets["css:docs"],
      js: assets["js:docs"],
      preload: FONTS_INNER,
    },
    active: "docs",
    body: docsHomeBody(pages),
  });
  writeFile("docs/index.html", docsHomeHtml);

  pages.forEach((page, i) => {
    const prev = i > 0 ? pages[i - 1] : null;
    const next = i < pages.length - 1 ? pages[i + 1] : null;
    const html = fullPage({
      headOpts: {
        title: `${page.title} · 文档`,
        description: page.description,
        path: page.href,
        page: "docs",
        css: assets["css:docs"],
        js: assets["js:docs"],
        preload: FONTS_INNER,
        type: "article",
      },
      active: "docs",
      body: docsPageBody({
        page,
        html: renderedBySlug[page.slug],
        toc: tocBySlug[page.slug],
        prev: prev ? { href: prev.href, title: prev.title } : null,
        next: next ? { href: next.href, title: next.title } : null,
      }),
    });
    writeFile(`docs/${page.slug}/index.html`, html);
  });

  const searchIndex = buildSearchIndex(pages, renderedBySlug);
  writeFile("assets/search-index.json", JSON.stringify(searchIndex));

  /* ---------- 404 ---------- */
  writeFile("404.html", notFoundPage());

  /* ---------- sitemap / robots / llms / CNAME ---------- */
  const urls = [
    { loc: `${SITE.url}/`, priority: "1.0", changefreq: "weekly" },
    { loc: `${SITE.url}/docs/`, priority: "0.9", changefreq: "weekly" },
    ...pages.map((p) => ({ loc: `${SITE.url}${p.href}`, priority: "0.8", changefreq: "monthly" })),
    { loc: `${SITE.url}/source/`, priority: "0.8", changefreq: "monthly" },
  ];
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) =>
      `  <url><loc>${u.loc}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`,
  )
  .join("\n")}
</urlset>
`;
  writeFile("sitemap.xml", sitemap);
  writeFile("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`);
  writeFile("CNAME", `${SITE.domain}\n`);
  writeFile(".nojekyll", "");

  const llms = `# Mote × MoteBench

> ${SITE.description}

- 官网：${SITE.url}/
- 文档：${SITE.url}/docs/
- 源码导览：${SITE.url}/source/
- GitHub：${SITE.github}
- 最新版本：Mote ${SITE.moteVersion}（${SITE.latestRelease}），MoteBench ${SITE.benchVersion}（${SITE.latestBenchRelease}，私有仓库 Release）

## 关键事实

- Mote 是用 Go 1.27 写成的 Agent 运行时，支持 DeepSeek、OpenAI、Anthropic 与 OpenAI 兼容端点。
- 入口：TUI（mote）、headless CLI（mote -p）、HTTP/SSE/WS（mote serve）、ACP（mote acp）、JSON-RPC（mote rpc）、Go/Python/TypeScript SDK、多租户网关（mote-gateway）。
- 安全：审批模式 auto / yolo 与只读 plan；deny > ask > allow；macOS Seatbelt 与 Linux bubblewrap + prlimit 沙箱；Windows 无原生 OS 沙箱；文件快照回退；工作树隔离子代理；permissions.allow_private_net 默认开启。
- 运行环境与技能：Mote 2.2 在 TUI、headless 与 serve 启动后后台准备共享 Python / Node 环境（<data_dir>/runtime），内嵌 pdf / docx / xlsx / pptx 技能；MOTE_TOOLS_DIR 可注入 rg / fd / agent-browser；MOTE_DISABLE_RUNTIME_ENV=1 可关闭自动准备。
- 提示与状态栏：系统提示由活动工具元数据生成 <tools> / <tool_rules>，项目指令、技能与运行环境使用独立标签区段；TUI 使用统一底部状态栏并在窄屏渐进降级。
- MoteBench：以 Mote 为内核的原生桌面工作台（MyGo + React 19 + Go 宿主），运行时不依赖 Node.js；macOS 13+ arm64 DMG 与 Windows x64 NSIS 安装包已随 2.2.0 发布（仓库为私有，需访问权限）。
- Mote 内核与 MoeJS 插件运行时不需要 Node.js；共享运行环境中的 Python 与可选 Node 前缀仅用于文档技能与脚本。
- 公开仓库 zhimoe/mote 暂未附带 LICENSE 文件。

## 文档

${pages.map((p) => `- [${p.title}](${SITE.url}${p.href}) — ${p.description}`).join("\n")}
`;
  writeFile("llms.txt", llms);

  console.log(`Built ${pages.length + 4} pages in ${Date.now() - t0}ms`);
  console.log("Assets:", JSON.stringify(assets));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
