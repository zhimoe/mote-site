import { initField } from "./field";
import { initShared, prefersReducedMotion } from "./shared";

initShared();
initField();
initMagnetic();
initInstall();
initHeroTerm();
initKernel();
initTour();
initPipe();

/* ========================================================================== */
/* Helpers                                                                     */
/* ========================================================================== */

/** Arrow-key roving focus for a set of tab-like buttons. */
function rovingKeys(tabs: HTMLElement[], select: (i: number) => void) {
  tabs.forEach((tab, i) => {
    tab.addEventListener("keydown", (e) => {
      let next = -1;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % tabs.length;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = tabs.length - 1;
      if (next < 0) return;
      e.preventDefault();
      select(next);
      tabs[next].focus();
    });
  });
}

function setSelected(tabs: HTMLElement[], active: (t: HTMLElement) => boolean) {
  tabs.forEach((t) => {
    const on = active(t);
    t.classList.toggle("is-active", on);
    t.setAttribute("aria-selected", String(on));
    t.tabIndex = on ? 0 : -1;
  });
}

/** Run `fn` while the element is on screen; `fn` returns a stopper. */
function whileVisible(el: Element, fn: () => () => void) {
  let stop: (() => void) | null = null;
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !stop) stop = fn();
    else if (!entry.isIntersecting && stop) {
      stop();
      stop = null;
    }
  }, { threshold: 0.25 }).observe(el);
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
/* Hero · install command                                                      */
/* ========================================================================== */

function initInstall() {
  const root = document.querySelector<HTMLElement>("[data-install]");
  if (!root) return;
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-os]"));
  const cmd = root.querySelector<HTMLElement>("[data-install-cmd]");
  const prompt = root.querySelector<HTMLElement>("[data-install-prompt]");
  const select = (i: number) => {
    const tab = tabs[i];
    setSelected(tabs, (t) => t === tab);
    if (cmd) cmd.textContent = tab.dataset.cmd || "";
    if (prompt) prompt.textContent = tab.dataset.prompt || "$";
  };
  tabs.forEach((t, i) => t.addEventListener("click", () => select(i)));
  rovingKeys(tabs, select);
  const ua = navigator.userAgent;
  if (/Windows/i.test(ua)) select(2);
  else if (/Linux/i.test(ua) && !/Android/i.test(ua)) select(1);
}

/* ========================================================================== */
/* Hero · terminal playback                                                    */
/* ========================================================================== */

function initHeroTerm() {
  const body = document.querySelector<HTMLElement>("[data-hero-term]");
  if (!body || prefersReducedMotion()) return;
  const lines = Array.from(body.querySelectorAll<HTMLElement>("p"));
  const typed = body.querySelector<HTMLElement>("[data-type] span");
  const full = typed?.textContent || "";
  const timers: number[] = [];
  const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));

  const play = () => {
    lines.forEach((l) => l.classList.add("is-hidden"));
    if (typed) typed.textContent = "";
    lines[0].classList.remove("is-hidden");
    body.classList.add("is-typing");
    let t = 400;
    for (let i = 1; i <= full.length; i++) {
      later(() => typed && (typed.textContent = full.slice(0, i)), t);
      t += 34;
    }
    later(() => body.classList.remove("is-typing"), t);
    const gaps = [500, 650, 900, 700, 900, 700];
    lines.slice(1).forEach((line, i) => {
      t += gaps[i] || 600;
      later(() => line.classList.remove("is-hidden"), t);
    });
    later(play, t + 4200);
  };

  whileVisible(body, () => {
    play();
    return () => {
      timers.forEach(clearTimeout);
      timers.length = 0;
      lines.forEach((l) => l.classList.remove("is-hidden"));
      if (typed) typed.textContent = full;
    };
  });
}

/* ========================================================================== */
/* Kernel · entries                                                            */
/* ========================================================================== */

function initKernel() {
  const root = document.querySelector<HTMLElement>("[data-kernel]");
  if (!root) return;
  const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-node]"));
  const panes = Array.from(root.querySelectorAll<HTMLElement>("[data-pane]"));
  const lines = Array.from(root.querySelectorAll<SVGElement>("[data-line], [data-packet]"));
  const detail = root.querySelector<HTMLElement>(".kernel-detail");
  const reduced = prefersReducedMotion();
  let current = buttons[0]?.dataset.node || "tui";

  const highlight = (id: string) => {
    setSelected(buttons, (b) => b.dataset.node === id);
    lines.forEach((l) => l.classList.toggle("is-active", (l.dataset.line || l.dataset.packet) === id));
  };

  const select = (id: string) => {
    if (id === current) return;
    current = id;
    highlight(id);
    panes.forEach((p) => {
      const on = p.dataset.pane === id;
      p.hidden = !on;
      p.classList.toggle("is-active", on);
    });
    if (detail && window.innerWidth <= 760) {
      const r = detail.getBoundingClientRect();
      if (r.top > window.innerHeight - 80 || r.top < 0) {
        detail.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      }
    }
  };

  buttons.forEach((b) => b.addEventListener("click", () => select(b.dataset.node || "tui")));
  // Desktop and mobile lists each get their own roving focus.
  root.querySelectorAll<HTMLElement>("[role=tablist]").forEach((list) => {
    const group = Array.from(list.querySelectorAll<HTMLButtonElement>("[data-node]"));
    rovingKeys(group, (i) => select(group[i].dataset.node || "tui"));
  });
  highlight(current);
}

/* ========================================================================== */
/* Workbench · scroll-driven tour                                              */
/* ========================================================================== */

function initTour() {
  const root = document.querySelector<HTMLElement>("[data-tour]");
  if (!root) return;
  const steps = Array.from(root.querySelectorAll<HTMLElement>("[data-step]"));
  const imgs = Array.from(root.querySelectorAll<HTMLImageElement>("[data-tour-img]"));
  const dots = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-goto]"));
  const title = root.querySelector<HTMLElement>("[data-tour-title]");
  const progress = root.querySelector<HTMLElement>("[data-tour-progress]");
  let current = "";

  const activate = (id: string) => {
    if (id === current) return;
    current = id;
    const index = steps.findIndex((s) => s.dataset.step === id);
    const step = steps[index];
    steps.forEach((s) => s.classList.toggle("is-active", s.dataset.step === id));
    imgs.forEach((img) => img.classList.toggle("is-active", img.dataset.tourImg === id));
    dots.forEach((d) => {
      if (d.dataset.goto === id) d.setAttribute("aria-current", "step");
      else d.removeAttribute("aria-current");
    });
    if (title && step?.dataset.title) title.textContent = step.dataset.title;
    if (progress) progress.style.transform = `scaleX(${(index + 1) / steps.length})`;
  };

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) activate((e.target as HTMLElement).dataset.step || "");
      });
    },
    { rootMargin: "-45% 0px -45% 0px" },
  );
  steps.forEach((s) => io.observe(s));

  dots.forEach((d) =>
    d.addEventListener("click", () => {
      const step = steps.find((s) => s.dataset.step === d.dataset.goto);
      step?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "center" });
    }),
  );
  activate(steps[0]?.dataset.step || "chat");
}

/* ========================================================================== */
/* Trust · tool-call pipeline                                                  */
/* ========================================================================== */

type Verdict = "pass" | "ask" | "block" | "warn" | "skip";
interface Scenario {
  steps: [Verdict, string][];
  result: [Verdict, string];
}

function initPipe() {
  const root = document.querySelector<HTMLElement>("[data-pipe]");
  const dataEl = document.getElementById("pipe-data");
  if (!root || !dataEl) return;
  let scenarios: Scenario[] = [];
  try {
    scenarios = JSON.parse(dataEl.textContent || "[]");
  } catch {
    return;
  }
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-scenario]"));
  const stages = Array.from(root.querySelectorAll<HTMLElement>("[data-stage]"));
  const pulse = root.querySelector<HTMLElement>("[data-pipe-pulse]");
  const result = root.querySelector<HTMLElement>("[data-pipe-result]");
  const reduced = prefersReducedMotion();
  const states = ["pass", "ask", "block", "warn", "skip", "idle"];
  let timers: number[] = [];
  let index = 0;
  let auto = !reduced;
  let cycle = 0;

  const setState = (el: HTMLElement, state: string) => {
    states.forEach((s) => el.classList.remove(`is-${s}`));
    el.classList.add(`is-${state}`);
  };
  const setText = (el: HTMLElement | null, text: string) => {
    const span = el?.querySelector("span");
    if (span) span.textContent = text;
  };

  const run = (i: number) => {
    timers.forEach(clearTimeout);
    timers = [];
    index = i;
    const s = scenarios[i];
    setSelected(tabs, (t) => t.dataset.scenario === String(i));
    const finish = () => {
      if (result) {
        setState(result, s.result[0]);
        setText(result, s.result[1]);
      }
      if (auto) timers.push(window.setTimeout(() => run((index + 1) % scenarios.length), 3600));
    };
    if (reduced) {
      stages.forEach((st, k) => {
        setState(st, s.steps[k][0]);
        setText(st.querySelector("[data-status]"), s.steps[k][1]);
      });
      if (pulse) pulse.style.setProperty("--p", "1");
      finish();
      return;
    }
    stages.forEach((st) => {
      setState(st, "idle");
      st.classList.remove("is-current");
      setText(st.querySelector("[data-status]"), "等待");
    });
    if (result) {
      setState(result, "idle");
      setText(result, "执行中…");
    }
    if (pulse) {
      pulse.style.transition = "none";
      pulse.style.setProperty("--p", "0");
      void pulse.offsetWidth;
      pulse.style.transition = "";
    }
    let stopped = false;
    s.steps.forEach(([state, text], k) => {
      timers.push(
        window.setTimeout(() => {
          const st = stages[k];
          stages.forEach((x) => x.classList.remove("is-current"));
          setState(st, state);
          if (!stopped) st.classList.add("is-current");
          setText(st.querySelector("[data-status]"), text);
          if (!stopped && pulse) pulse.style.setProperty("--p", String((k + 1) / stages.length));
          if (state === "block") stopped = true;
        }, 380 + k * 640),
      );
    });
    timers.push(window.setTimeout(finish, 380 + stages.length * 640));
  };

  tabs.forEach((t, i) =>
    t.addEventListener("click", () => {
      auto = false;
      run(i);
    }),
  );
  rovingKeys(tabs, (i) => {
    auto = false;
    run(i);
  });

  whileVisible(root, () => {
    run(cycle++ === 0 ? 0 : index);
    return () => {
      timers.forEach(clearTimeout);
      timers = [];
    };
  });
}
