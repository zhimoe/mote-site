import { initField } from "./field";
import { initShared, escapeHtml as esc, prefersReducedMotion } from "./shared";

initShared();
initField();
initMagnetic();
initOrbit();
initTour();
initTrust();
initBento();
initSurfaces();

function initMagnetic() {
  if (prefersReducedMotion()) return;
  document.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((btn) => {
    btn.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const r = btn.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - 0.5) * 12;
      const y = ((e.clientY - r.top) / r.height - 0.5) * 8;
      btn.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    });
    btn.addEventListener("pointerleave", () => {
      btn.style.transform = "";
    });
  });
}

/* ========================================================================== */
/* Kernel orbit map                                                            */
/* ========================================================================== */

interface OrbitNode {
  id: string;
  idx: string;
  cat: string;
  title: string;
  en: string;
  desc: string;
  points: string[];
  code: string;
  link: string;
  linkLabel: string;
}

function orbitDetailHtml(n: OrbitNode): string {
  return `
  <div class="kd-top mono">
    <span class="kd-index">[ ${esc(n.idx)} — 08 ]</span>
    <span class="kd-cat">${esc(n.cat)}</span>
  </div>
  <h3 class="kd-title">${esc(n.title)}</h3>
  <p class="kd-en display-type">${esc(n.en)}</p>
  <p class="kd-desc">${esc(n.desc)}</p>
  <ul class="kd-points">
    ${n.points.map((p) => `<li><span class="kd-bullet" aria-hidden="true">✦</span><span>${esc(p)}</span></li>`).join("")}
  </ul>
  <div class="kd-foot">
    <code class="kd-code mono">${esc(n.code)}</code>
    <a class="link-arrow" href="${esc(n.link)}">${esc(n.linkLabel)} <span aria-hidden="true">→</span></a>
  </div>`;
}

function initOrbit() {
  const detail = document.getElementById("kernel-detail");
  const dataEl = document.getElementById("orbit-data");
  if (!detail || !dataEl) return;
  let nodes: OrbitNode[] = [];
  try {
    nodes = JSON.parse(dataEl.textContent || "[]");
  } catch {
    return;
  }
  const byId = new Map(nodes.map((n) => [n.id, n]));
  if (!byId.size) return;
  let current = "bench";
  const reduced = prefersReducedMotion();

  const applyActive = (id: string) => {
    document.querySelectorAll<HTMLElement>("[data-node]").forEach((b) => {
      const on = b.dataset.node === id;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    document.querySelectorAll<SVGLineElement>("[data-line]").forEach((l) => {
      l.classList.toggle("is-active", l.dataset.line === id);
    });
  };

  const select = (id: string) => {
    const n = byId.get(id);
    if (!n || id === current) return;
    current = id;
    applyActive(id);
    detail.classList.add("is-swapping");
    window.setTimeout(
      () => {
        detail.innerHTML = orbitDetailHtml(n);
        (detail as HTMLElement).dataset.idx = n.idx;
        detail.classList.remove("is-swapping");
        if (window.innerWidth <= 760) {
          const r = detail.getBoundingClientRect();
          if (r.top > window.innerHeight - 60 || r.top < 0) {
            detail.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
          }
        }
      },
      reduced ? 0 : 170,
    );
  };

  document.querySelectorAll<HTMLElement>("[data-node]").forEach((b) => {
    b.addEventListener("click", () => select(b.dataset.node || "bench"));
  });
  applyActive("bench");
  (detail as HTMLElement).dataset.idx = "01";
}

/* ========================================================================== */
/* Tour · MoteBench screenshots                                                 */
/* ========================================================================== */

interface TourItem {
  id: string;
  num: string;
  title: string;
  img: string;
  alt: string;
  caption: string;
  chips: string[];
  windowTitle: string;
}

function initTour() {
  const dataEl = document.getElementById("tour-data");
  const root = document.querySelector<HTMLElement>("[data-tour-root]");
  if (!dataEl || !root) return;
  let items: TourItem[] = [];
  try {
    items = JSON.parse(dataEl.textContent || "[]");
  } catch {
    return;
  }
  const byId = new Map(items.map((t) => [t.id, t]));
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-tour]"));
  const imgs = Array.from(root.querySelectorAll<HTMLImageElement>("[data-tour-img]"));
  const titleEl = root.querySelector<HTMLElement>("[data-tour-title]");
  const countEl = root.querySelector<HTMLElement>("[data-tour-count]");
  const indexEl = root.querySelector<HTMLElement>("[data-tour-index]");
  const captionEl = root.querySelector<HTMLElement>("[data-tour-caption]");
  const chipsEl = root.querySelector<HTMLElement>("[data-tour-chips]");
  let current = items[0]?.id || "chat";
  const total = String(items.length).padStart(2, "0");
  const reduced = prefersReducedMotion();

  const select = (id: string, focus = false) => {
    const item = byId.get(id);
    if (!item || id === current) return;
    current = id;
    tabs.forEach((tab) => {
      const on = tab.dataset.tour === id;
      tab.classList.toggle("is-active", on);
      tab.setAttribute("aria-selected", on ? "true" : "false");
      tab.tabIndex = on ? 0 : -1;
      if (on && focus) tab.focus();
    });
    imgs.forEach((img) => img.classList.toggle("is-active", img.dataset.tourImg === id));
    const panel = root.querySelector<HTMLElement>("#tour-panel");
    if (panel) panel.setAttribute("aria-labelledby", `tour-tab-${id}`);
    if (titleEl) titleEl.textContent = item.windowTitle;
    if (countEl) countEl.textContent = `[ ${item.num} / ${total} ]`;
    if (indexEl) indexEl.textContent = `[ ${item.num} / ${total} ]`;
    if (captionEl) {
      if (reduced) {
        captionEl.textContent = item.caption;
      } else {
        captionEl.style.opacity = "0";
        window.setTimeout(() => {
          if (current !== id) return;
          captionEl.textContent = item.caption;
          captionEl.style.opacity = "1";
        }, 160);
      }
    }
    if (chipsEl) {
      chipsEl.innerHTML = item.chips.map((c) => `<span class="chip mono">${esc(c)}</span>`).join("");
    }
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(tab.dataset.tour || ""));
    tab.addEventListener("keydown", (e) => {
      let next = -1;
      if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (i + 1) % tabs.length;
      else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = tabs.length - 1;
      if (next >= 0) {
        e.preventDefault();
        select(tabs[next].dataset.tour || "", true);
      }
    });
  });
}

/* ========================================================================== */
/* Trust · control deck                                                        */
/* ========================================================================== */

function initTrust() {
  const root = document.querySelector<HTMLElement>("[data-trust-root]");
  if (!root) return;

  /* tabs --------------------------------------------------------------- */
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>(".trust-tab"));
  const panels = Array.from(root.querySelectorAll<HTMLElement>("[data-trust-panel]"));
  const selectTab = (id: string, focus = false) => {
    tabs.forEach((tab) => {
      const on = tab.dataset.trust === id;
      tab.classList.toggle("is-active", on);
      tab.setAttribute("aria-selected", on ? "true" : "false");
      tab.tabIndex = on ? 0 : -1;
      if (on && focus) tab.focus();
    });
    panels.forEach((panel) => {
      const on = panel.dataset.trustPanel === id;
      panel.hidden = !on;
      panel.classList.toggle("is-active", on);
    });
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => selectTab(tab.dataset.trust || "policy"));
    tab.addEventListener("keydown", (e) => {
      let next = -1;
      if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (i + 1) % tabs.length;
      else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = tabs.length - 1;
      if (next >= 0) {
        e.preventDefault();
        selectTab(tabs[next].dataset.trust || "", true);
      }
    });
  });

  /* policy probe -------------------------------------------------------- */
  const probeResults: Record<string, string> = {
    allow: "决策：<b>allow</b> · 直接放行，写入审计",
    deny: "决策：<b>deny</b> · 拒绝执行，并告知模型原因",
    ask: "决策：<b>ask</b> · 交给你确认，等待审批结果",
  };
  const probeResult = root.querySelector<HTMLElement>("[data-probe-result]");
  root.querySelectorAll<HTMLButtonElement>(".probe-cmd").forEach((btn) => {
    btn.addEventListener("click", () => {
      const probe = btn.dataset.probe || "allow";
      root.querySelectorAll(".probe-cmd").forEach((b) => b.classList.toggle("is-active", b === btn));
      root.querySelectorAll<HTMLElement>(".rule").forEach((rule) => {
        rule.classList.toggle("is-hit", rule.dataset.rule === probe);
      });
      if (probeResult) {
        probeResult.classList.toggle("is-deny", probe === "deny");
        probeResult.classList.toggle("is-ask", probe === "ask");
        probeResult.innerHTML = `<span class="pr-dot"></span>${probeResults[probe] || probeResults.allow}`;
      }
    });
  });

  /* approval ------------------------------------------------------------ */
  const approvalCard = root.querySelector<HTMLElement>(".approval-card");
  const approvalResult = root.querySelector<HTMLElement>("[data-approval-result]");
  const approvalText = root.querySelector<HTMLElement>("[data-approval-text]");
  const approvalCopy: Record<string, { text: string; cls: string }> = {
    allow: { text: "已允许一次 · 继续执行，结果写入审计", cls: "is-approved" },
    always: { text: "已在本会话始终允许该工具 · 仅匹配相同参数", cls: "is-approved" },
    deny: { text: "已拒绝 · 本轮停止该工具调用，并告知模型", cls: "is-denied" },
  };
  root.querySelectorAll<HTMLButtonElement>("[data-approval]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const choice = btn.dataset.approval || "allow";
      const info = approvalCopy[choice] || approvalCopy.allow;
      approvalCard?.classList.add("is-decided");
      if (approvalResult) {
        approvalResult.classList.remove("is-approved", "is-denied");
        approvalResult.classList.add(info.cls);
      }
      if (approvalText) approvalText.textContent = info.text;
    });
  });

  /* rewind -------------------------------------------------------------- */
  const rewindBtn = root.querySelector<HTMLButtonElement>("[data-rewind-btn]");
  const rewindFiles = Array.from(root.querySelectorAll<HTMLElement>("[data-rewind] [data-file]"));
  const rewindHint = root.querySelector<HTMLElement>("[data-rewind-hint]");
  let restored = false;
  if (rewindBtn) {
    rewindBtn.addEventListener("click", () => {
      restored = !restored;
      rewindFiles.forEach((file) => {
        file.classList.toggle("is-restored", restored);
        const state = file.querySelector<HTMLElement>(".rw-state");
        if (state) state.textContent = restored ? "已恢复" : "已修改";
      });
      rewindBtn.textContent = restored ? "重置演示" : "回退到这条消息";
      if (rewindHint) {
        rewindHint.textContent = restored
          ? "3 个文件已恢复 · 会话分支已移到目标消息"
          : "先核对快照与内容摘要，再恢复文件";
      }
    });
  }

  /* worktree ------------------------------------------------------------ */
  const wtStage = root.querySelector<HTMLElement>("[data-worktree]");
  const mergeBtn = root.querySelector<HTMLButtonElement>("[data-merge-btn]");
  const wtResult = root.querySelector<HTMLElement>("[data-wt-result]");
  let merged = false;
  if (mergeBtn && wtStage) {
    mergeBtn.addEventListener("click", () => {
      merged = !merged;
      wtStage.classList.toggle("is-merged", merged);
      mergeBtn.textContent = merged ? "已合并 ✓（点击撤销）" : "审查摘要并合并";
      if (wtResult) {
        wtResult.textContent = merged
          ? "已合并 · digest 匹配 · 不自动提交"
          : "主工作区未被触碰 · 冲突则整批拒绝";
      }
    });
  }
}

/* ========================================================================== */
/* Bento micro-interactions                                                    */
/* ========================================================================== */

function initBento() {
  // mini command palette
  const paletteRows = Array.from(document.querySelectorAll<HTMLElement>(".mini-palette .mp-row"));
  paletteRows.forEach((row) => {
    const on = () => {
      paletteRows.forEach((r) => r.classList.toggle("is-on", r === row));
    };
    row.addEventListener("mouseenter", on);
    row.addEventListener("click", on);
  });

  // diff hunk staging
  const miniDiff = document.querySelector<HTMLElement>("[data-mini-diff]");
  const stageBtn = miniDiff?.querySelector<HTMLButtonElement>("[data-stage-hunk]");
  if (miniDiff && stageBtn) {
    stageBtn.addEventListener("click", () => {
      const on = miniDiff.classList.toggle("is-staged");
      stageBtn.textContent = on ? "已暂存 ✓" : "暂存此块";
    });
  }

  // accent swatches
  const accentDemo = document.querySelector<HTMLElement>("[data-accent-demo]");
  if (accentDemo) {
    const label = accentDemo.querySelector<HTMLElement>("[data-accent-name-label]");
    const en: Record<string, string> = {
      招行红: "CMB RED",
      宝石蓝: "SAPPHIRE",
      翡翠绿: "JADE",
      琥珀橙: "AMBER",
      玫瑰粉: "ROSE",
    };
    const swatches = Array.from(accentDemo.querySelectorAll<HTMLButtonElement>(".ad-swatch"));
    swatches.forEach((sw) => {
      sw.addEventListener("click", () => {
        const color = sw.dataset.accentColor || "#c7000b";
        const name = sw.dataset.accentName || "招行红";
        swatches.forEach((s) => s.classList.toggle("is-active", s === sw));
        accentDemo.style.setProperty("--demo-accent", color);
        if (label) label.textContent = `${name} · ${en[name] || "ACCENT"}`;
      });
    });
  }
}

/* ========================================================================== */
/* Surfaces · integration tabs                                                 */
/* ========================================================================== */

function initSurfaces() {
  const root = document.querySelector<HTMLElement>("[data-surfaces-root]");
  if (!root) return;
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-surface]"));
  const panes = Array.from(root.querySelectorAll<HTMLElement>("[data-pane]"));
  const select = (id: string, focus = false) => {
    tabs.forEach((tab) => {
      const on = tab.dataset.surface === id;
      tab.classList.toggle("is-active", on);
      tab.setAttribute("aria-selected", on ? "true" : "false");
      tab.tabIndex = on ? 0 : -1;
      if (on && focus) tab.focus();
    });
    panes.forEach((pane) => {
      const on = pane.dataset.pane === id;
      pane.hidden = !on;
      pane.classList.toggle("is-active", on);
    });
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(tab.dataset.surface || "tui"));
    tab.addEventListener("keydown", (e) => {
      let next = -1;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % tabs.length;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = tabs.length - 1;
      if (next >= 0) {
        e.preventDefault();
        select(tabs[next].dataset.surface || "", true);
      }
    });
  });
}
