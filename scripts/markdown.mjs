import { Marked } from "marked";
import { createHighlighter } from "shiki";
import { esc } from "./layout.mjs";

let highlighter = null;

const LANGS = [
  "bash",
  "json",
  "python",
  "go",
  "javascript",
  "typescript",
  "diff",
  "toml",
  "yaml",
  "http",
  "html",
  "css",
  "markdown",
  "text",
];

const LANG_ALIASES = {
  sh: "bash",
  shell: "bash",
  zsh: "bash",
  console: "bash",
  js: "javascript",
  ts: "typescript",
  py: "python",
  jsonc: "json",
  yml: "yaml",
  md: "markdown",
  txt: "text",
  plain: "text",
  plaintext: "text",
  consoletext: "text",
};

const LANG_LABEL = {
  bash: "shell",
  json: "json",
  python: "python",
  go: "go",
  javascript: "javascript",
  typescript: "typescript",
  diff: "diff",
  toml: "toml",
  yaml: "yaml",
  http: "http",
  html: "html",
  css: "css",
  markdown: "markdown",
  text: "text",
};

export async function initHighlighter() {
  if (!highlighter) {
    highlighter = await createHighlighter({
      themes: ["github-light"],
      langs: LANGS,
    });
  }
  return highlighter;
}

export function highlightCode(code, lang = "text") {
  const raw = String(lang || "text").toLowerCase().split(/[\s:]/)[0];
  const resolved = LANG_ALIASES[raw] || raw;
  const safeLang = LANGS.includes(resolved) ? resolved : "text";
  if (safeLang === "text") {
    return `<pre class="shiki shiki-plain"><code>${esc(code)}</code></pre>`;
  }
  return highlighter.codeToHtml(code, { lang: safeLang, theme: "github-light" });
}

/** Build a code window with header + copy button. Used by docs and home page. */
export function codeWindow({ code, lang = "text", title = "", meta = "", extraClass = "" }) {
  const resolved = LANG_ALIASES[String(lang).toLowerCase()] || String(lang).toLowerCase();
  const label = title || LANG_LABEL[resolved] || resolved;
  const body = highlightCode(code, resolved);
  return `<div class="code-block ${extraClass}" data-lang="${esc(resolved)}">
  <div class="code-head">
    <span class="code-dots" aria-hidden="true"><i></i><i></i><i></i></span>
    <span class="code-title mono">${esc(label)}</span>
    ${meta ? `<span class="code-meta mono">${esc(meta)}</span>` : ""}
    <button class="copy-code mono" type="button" data-copy aria-label="复制代码">
      <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M10.5 5.5V3.8A1.3 1.3 0 0 0 9.2 2.5H3.8A1.3 1.3 0 0 0 2.5 3.8v5.4a1.3 1.3 0 0 0 1.3 1.3h1.7" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>
      <span>复制</span>
    </button>
  </div>
  ${body}
</div>`;
}

const CALLOUT_TITLES = {
  NOTE: "说明",
  TIP: "提示",
  WARNING: "注意",
  IMPORTANT: "重要",
  CAUTION: "当心",
};

function preprocessCallouts(md) {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const out = [];
  const callouts = [];
  let i = 0;
  while (i < lines.length) {
    const m = lines[i].match(/^>\s*\[!(NOTE|TIP|WARNING|IMPORTANT|CAUTION)\]\s*$/i);
    if (!m) {
      out.push(lines[i]);
      i++;
      continue;
    }
    const type = m[1].toUpperCase();
    const inner = [];
    i++;
    while (i < lines.length && /^>/.test(lines[i])) {
      inner.push(lines[i].replace(/^>\s?/, ""));
      i++;
    }
    const id = callouts.length;
    callouts.push({ type, body: inner.join("\n") });
    out.push("", `@@CALLOUT_${id}@@`, "");
  }
  return { md: out.join("\n"), callouts };
}

function slugify(text) {
  const base = String(text)
    .trim()
    .toLowerCase()
    .replace(/[`*_~]/g, "")
    .replace(/[\s　]+/g, "-")
    .replace(/[^\p{L}\p{N}-]/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return base || "section";
}

export function htmlToText(html) {
  return String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function renderInlineSvgCopy() {
  return `<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M10.5 5.5V3.8A1.3 1.3 0 0 0 9.2 2.5H3.8A1.3 1.3 0 0 0 2.5 3.8v5.4a1.3 1.3 0 0 0 1.3 1.3h1.7" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>`;
}

/**
 * Render a markdown document.
 * @returns {{ html: string, toc: Array<{depth:number,id:string,text:string}> }}
 */
export function renderMarkdown(md, { headingOffset = 0 } = {}) {
  const state = { toc: [], usedIds: new Map() };
  const { md: prepared, callouts } = preprocessCallouts(md);

  const marked = new Marked({ gfm: true, breaks: false });
  marked.use({
    renderer: {
      heading(token) {
        const depth = Math.min(6, Math.max(1, token.depth + headingOffset));
        let text = token.text || "";
        // Plain heading text (strip markdown syntax like inline code / emphasis).
        const plain = htmlToText(this.parser.parseInline(token.tokens || []));
        const base = slugify(plain || text);
        const count = state.usedIds.get(base) || 0;
        state.usedIds.set(base, count + 1);
        const id = count ? `${base}-${count + 1}` : base;
        if (depth === 2 || depth === 3) {
          state.toc.push({ depth, id, text: plain });
        }
        const inner = this.parser.parseInline(token.tokens || []);
        return `<h${depth} id="${esc(id)}">${inner}<a class="heading-anchor" href="#${esc(id)}" aria-hidden="true" tabindex="-1">#</a></h${depth}>\n`;
      },
      code(token) {
        const lang = (token.lang || "text").trim();
        return (
          codeWindow({
            code: token.text,
            lang,
            extraClass: "code-block--doc",
          }) + "\n"
        );
      },
      link(token) {
        const href = token.href || "";
        const external = /^https?:\/\//i.test(href);
        const title = token.title ? ` title="${esc(token.title)}"` : "";
        const inner = this.parser.parseInline(token.tokens || []);
        if (external) {
          return `<a href="${esc(href)}"${title} target="_blank" rel="noreferrer">${inner}<span class="ext-arrow" aria-hidden="true">↗</span></a>`;
        }
        return `<a href="${esc(href)}"${title}>${inner}</a>`;
      },
      image(token) {
        const alt = esc(token.text || "");
        const src = esc(token.href || "");
        const title = token.title ? `<figcaption>${esc(token.title)}</figcaption>` : "";
        return `<figure class="doc-figure"><img src="${src}" alt="${alt}" loading="lazy" decoding="async">${title}</figure>`;
      },
    },
  });

  let html = marked.parse(prepared);

  // Restore callouts (recursively rendered).
  callouts.forEach((c, idx) => {
    const title = CALLOUT_TITLES[c.type] || "说明";
    const inner = renderMarkdown(c.body).html;
    const block = `<div class="callout callout-${c.type.toLowerCase()}"><div class="callout-title"><span class="callout-mark" aria-hidden="true">✦</span>${title}</div><div class="callout-body">${inner}</div></div>`;
    html = html.replace(`<p>@@CALLOUT_${idx}@@</p>`, block).replace(`@@CALLOUT_${idx}@@`, block);
  });

  // Wrap tables for horizontal scrolling.
  html = html
    .replace(/<table>/g, '<div class="table-wrap"><table>')
    .replace(/<\/table>/g, "</table></div>");

  return { html, toc: state.toc };
}

export function copyButtonSvg() {
  return renderInlineSvgCopy();
}
