import { initShared, escapeHtml as esc, prefersReducedMotion } from "./shared";

initShared();
initHeroField();
initHeroTilt();
initMagnetic();
initOrbit();
initTour();
initTrust();
initBento();
initSurfaces();

/* ========================================================================== */
/* Hero · living mote field                                                    */
/* ========================================================================== */

interface OrbitParticle {
  r: number;
  angle: number;
  speed: number;
  size: number;
  alpha: number;
  red: boolean;
  phase: number;
  wobble: number;
  star: boolean;
}
interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  red: boolean;
  phase: number;
}

function initHeroField() {
  const hero = document.querySelector<HTMLElement>(".hero");
  const canvas = document.getElementById("mote-field") as HTMLCanvasElement | null;
  const stage = document.getElementById("hero-stage");
  if (!hero || !canvas || !stage) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const reduced = prefersReducedMotion();
  let W = 0;
  let H = 0;
  let cx = 0;
  let cy = 0;
  let maxR = 360;
  let orbit: OrbitParticle[] = [];
  let dust: DustParticle[] = [];
  let raf = 0;
  let visible = true;
  let last = 0;
  let time = 0;
  const pointer = { x: -9999, y: -9999, active: false };

  const layout = () => {
    const hr = hero.getBoundingClientRect();
    W = Math.max(1, hr.width);
    H = Math.max(1, hr.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sr = stage.getBoundingClientRect();
    cx = sr.left - hr.left + sr.width * (W < 760 ? 0.5 : 0.54);
    cy = sr.top - hr.top + sr.height * 0.42;
    maxR = Math.max(sr.width, sr.height) * 0.6;
    seed();
    draw();
  };

  const seed = () => {
    const count = W > 1100 ? 560 : W > 700 ? 400 : 210;
    orbit = [];
    for (let i = 0; i < count; i++) {
      const band = Math.pow(Math.random(), 0.74);
      orbit.push({
        r: maxR * (0.2 + band * 1.16),
        angle: Math.random() * Math.PI * 2,
        speed: (0.000045 + Math.random() * 0.000115) * (Math.random() < 0.88 ? 1 : -1) * (1.2 - band * 0.55),
        size: 0.55 + Math.random() * 1.45,
        alpha: 0.1 + Math.random() * 0.42,
        red: Math.random() < 0.34,
        phase: Math.random() * Math.PI * 2,
        wobble: 3 + Math.random() * 13,
        star: Math.random() < 0.03,
      });
    }
    dust = [];
    const dcount = W > 700 ? 64 : 28;
    for (let i = 0; i < dcount; i++) {
      dust.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.06,
        vy: (Math.random() - 0.5) * 0.06,
        size: 0.5 + Math.random() * 1.1,
        alpha: 0.08 + Math.random() * 0.24,
        red: Math.random() < 0.28,
        phase: Math.random() * 6.28,
      });
    }
  };

  const drawStar = (x: number, y: number, s: number) => {
    ctx.beginPath();
    ctx.moveTo(x, y - s);
    ctx.quadraticCurveTo(x, y, x + s, y);
    ctx.quadraticCurveTo(x, y, x, y + s);
    ctx.quadraticCurveTo(x, y, x - s, y);
    ctx.quadraticCurveTo(x, y, x, y - s);
    ctx.closePath();
    ctx.fill();
  };

  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    const t = time;

    // Free drifting dust
    for (const p of dust) {
      if (!reduced) {
        p.x += p.vx + Math.sin(t * 0.0004 + p.phase) * 0.05;
        p.y += p.vy + Math.cos(t * 0.00032 + p.phase) * 0.04;
        if (p.x < -10) p.x = W + 10;
        if (p.x > W + 10) p.x = -10;
        if (p.y < -10) p.y = H + 10;
        if (p.y > H + 10) p.y = -10;
      }
      const tw = 0.72 + 0.28 * Math.sin(t * 0.0011 + p.phase * 3);
      ctx.globalAlpha = p.alpha * tw;
      ctx.fillStyle = p.red ? "#c7000b" : "#151310";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Orbital motes
    for (const p of orbit) {
      const ang = p.angle + t * p.speed;
      let x = cx + Math.cos(ang) * p.r + Math.sin(t * 0.0006 + p.phase) * p.wobble;
      let y = cy + Math.sin(ang) * p.r * 0.58 + Math.cos(t * 0.00052 + p.phase * 1.3) * p.wobble * 0.8;
      let alpha = p.alpha;
      let size = p.size;

      if (pointer.active && !reduced) {
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const d2 = dx * dx + dy * dy;
        const R = 132;
        if (d2 < R * R) {
          const d = Math.sqrt(d2) || 1;
          const f = (1 - d / R) * 30;
          x += (dx / d) * f - (dy / d) * f * 0.35;
          y += (dy / d) * f + (dx / d) * f * 0.35;
          alpha = Math.min(0.72, alpha + (1 - d / R) * 0.22);
          size += (1 - d / R) * 0.5;
        }
      }

      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.red ? "#c7000b" : "#151310";
      if (p.star) {
        drawStar(x, y, size * 3.6);
      } else {
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  };

  const frame = (now: number) => {
    if (!visible) return;
    const dt = Math.min(50, now - (last || now));
    last = now;
    time += dt;
    draw();
    raf = requestAnimationFrame(frame);
  };

  const start = () => {
    if (reduced || raf) return;
    last = 0;
    raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  };

  let resizeTimer = 0;
  window.addEventListener(
    "resize",
    () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        layout();
      }, 140);
    },
    { passive: true },
  );

  hero.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    const r = hero.getBoundingClientRect();
    pointer.x = e.clientX - r.left;
    pointer.y = e.clientY - r.top;
    pointer.active = true;
  });
  hero.addEventListener("pointerleave", () => {
    pointer.active = false;
  });

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible) start();
        else stop();
      },
      { threshold: 0.02 },
    );
    io.observe(hero);
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else if (visible) start();
  });

  layout();
  start();
}

/* ========================================================================== */
/* Hero · tilt, parallax & magnetic buttons                                    */
/* ========================================================================== */

function initHeroTilt() {
  const stage = document.getElementById("hero-stage") as HTMLElement | null;
  if (!stage) return;
  const reduced = prefersReducedMotion();
  const floats = Array.from(stage.querySelectorAll<HTMLElement>(".float-card"));
  const bases = floats.map((el) => (el.classList.contains("float-terminal") ? -2.2 : 3));

  stage.addEventListener("pointermove", (e) => {
    if (reduced || e.pointerType === "touch") return;
    const r = stage.getBoundingClientRect();
    const nx = Math.max(-1.4, Math.min(1.4, ((e.clientX - r.left) / r.width) * 2 - 1));
    const ny = Math.max(-1.4, Math.min(1.4, ((e.clientY - r.top) / r.height) * 2 - 1));
    stage.classList.add("is-tilting");
    stage.style.setProperty("--ry", `${(nx * 4.6).toFixed(2)}deg`);
    stage.style.setProperty("--rx", `${(-ny * 3.4).toFixed(2)}deg`);
    floats.forEach((el, i) => {
      const depth = i === 0 ? -10 : 9;
      el.style.transform = `translate(${(nx * depth).toFixed(1)}px, ${(ny * depth * 0.75).toFixed(1)}px) rotate(${bases[i]}deg)`;
    });
  });

  stage.addEventListener("pointerleave", () => {
    stage.classList.remove("is-tilting");
    stage.style.setProperty("--ry", "0deg");
    stage.style.setProperty("--rx", "0deg");
    floats.forEach((el, i) => {
      el.style.transform = `rotate(${bases[i]}deg)`;
    });
  });
}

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
  <p class="kd-en serif">${esc(n.en)}</p>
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
