import { initShared, escapeHtml as esc, prefersReducedMotion } from "./shared";

initShared();
initRepoExplorer();
initBuildSwitch();
initGhLive();

/* ---------------------------- Repo explorer ------------------------------ */

interface RepoModule {
  id: string;
  path: string;
  short: string;
  tag: string;
  lines: string;
  files: string;
  title: string;
  desc: string;
  entries: string[];
  href: string;
}

function detailHtml(m: RepoModule, idx: number): string {
  const total = "10";
  return `
  <div class="rd-top mono">
    <span class="rd-index">[ ${String(idx + 1).padStart(2, "0")} / ${total} ]</span>
    <span class="rd-tag">${esc(m.tag)}</span>
  </div>
  <span class="rd-path mono">${esc(m.path)}</span>
  <h3 class="rd-title">${esc(m.title)}</h3>
  <p class="rd-desc">${esc(m.desc)}</p>
  <div class="rd-entries">
    <span class="rd-entries-label mono">关键入口</span>
    <div class="rd-chips mono">${m.entries.map((e) => `<span>${esc(e)}</span>`).join("")}</div>
  </div>
  <div class="rd-foot">
    <div class="rd-stat"><strong class="serif">${esc(m.lines)}</strong><span class="mono">${esc(m.files)}</span></div>
    <a class="link-arrow" href="${esc(m.href)}" target="_blank" rel="noreferrer">在 GitHub 查看 <span aria-hidden="true">↗</span></a>
  </div>`;
}

function initRepoExplorer() {
  const dataEl = document.getElementById("repo-modules-data");
  const detail = document.getElementById("repo-detail");
  if (!dataEl || !detail) return;
  let modules: RepoModule[] = [];
  try {
    modules = JSON.parse(dataEl.textContent || "[]");
  } catch {
    return;
  }
  const byId = new Map(modules.map((m, i) => [m.id, { m, i }]));
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>(".repo-node"));
  const reduced = prefersReducedMotion();
  let current = buttons[0]?.dataset.module || "runtime";

  const select = (id: string) => {
    const found = byId.get(id);
    if (!found || id === current) return;
    current = id;
    buttons.forEach((b) => {
      const on = b.dataset.module === id;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    detail.classList.add("is-swapping");
    window.setTimeout(
      () => {
        detail.innerHTML = detailHtml(found.m, found.i);
        detail.classList.remove("is-swapping");
      },
      reduced ? 0 : 160,
    );
  };

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => select(btn.dataset.module || "runtime"));
  });
}

/* ----------------------------- Build switch ------------------------------ */

function initBuildSwitch() {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-build-tab]"));
  const panes = Array.from(document.querySelectorAll<HTMLElement>("[data-build-pane]"));
  if (!tabs.length) return;
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const id = tab.dataset.buildTab;
      tabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle("is-active", on);
        t.setAttribute("aria-selected", on ? "true" : "false");
      });
      panes.forEach((p) => p.classList.toggle("is-active", p.dataset.buildPane === id));
    });
  });
}

/* ------------------------------- GitHub live ------------------------------ */

async function initGhLive() {
  const el = document.querySelector<HTMLElement>("[data-gh-live]");
  if (!el) return;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 4500);
  try {
    const res = await fetch("https://api.github.com/repos/zhimoe/mote", {
      headers: { Accept: "application/vnd.github+json" },
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(String(res.status));
    const data = await res.json();
    const stars = Number(data.stargazers_count || 0);
    const forks = Number(data.forks_count || 0);
    const pushed = data.pushed_at ? String(data.pushed_at).slice(0, 10) : "";
    const parts = ["GITHUB LIVE"];
    if (stars > 0) parts.push(`★ ${stars}`);
    if (forks > 0) parts.push(`FORK ${forks}`);
    if (pushed) parts.push(`PUSHED ${pushed}`);
    el.textContent = parts.join(" · ");
    el.classList.add("is-live");
  } catch {
    el.textContent = "GITHUB · SOURCE OF TRUTH";
  } finally {
    window.clearTimeout(timer);
  }
}
