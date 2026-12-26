import { initShared, escapeHtml as esc, prefersReducedMotion } from "./shared";

initShared();
initRepoExplorer();
initBuildSwitch();

/* ---------------------------- Repo explorer ------------------------------ */

interface RepoModule {
  id: string;
  path: string;
  short: string;
  tag: string;
  title: string;
  desc: string;
  entries: string[];
  href: string;
}

function detailHtml(m: RepoModule, idx: number, total: number): string {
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
        if (current !== id) return;
        detail.innerHTML = detailHtml(found.m, found.i, modules.length);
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
        t.setAttribute("aria-pressed", on ? "true" : "false");
      });
      panes.forEach((p) => p.classList.toggle("is-active", p.dataset.buildPane === id));
    });
  });
}
