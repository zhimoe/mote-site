/* Shared interactions: header, progress, mobile menu, reveal, copy buttons. */

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  root.querySelector<T & Element>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T & Element>(sel));

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function initShared() {
  initHeader();
  initReveal();
  initCopy();
  initMobileMenu();
}

function initHeader() {
  const header = $("[data-header]");
  const bar = $(".scroll-progress i");
  let ticking = false;

  const update = () => {
    const y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("is-scrolled", y > 14);
    if (bar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      bar.style.transform = `scaleX(${p.toFixed(4)})`;
    }
    ticking = false;
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  update();
}

function initReveal() {
  const items = $$("[data-reveal]");
  if (!items.length) return;

  // Stagger siblings inside the same parent.
  const groups = new Map<Element, Element[]>();
  items.forEach((el) => {
    const p = el.parentElement;
    if (!p) return;
    if (!groups.has(p)) groups.set(p, []);
    groups.get(p)!.push(el);
  });
  groups.forEach((els) => {
    els.forEach((el, i) => {
      if (i > 0) el.style.setProperty("--reveal-delay", `${Math.min(i, 5) * 70}ms`);
    });
  });

  if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("in-view"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          io.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
  );
  items.forEach((el) => io.observe(el));
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

function markCopied(btn: HTMLElement, ok: boolean, label: string) {
  const span = btn.querySelector("span");
  const original = btn.dataset.copyLabel || span?.textContent || "复制";
  btn.dataset.copyLabel = original;
  if (span) span.textContent = ok ? "已复制" : "复制失败";
  btn.classList.toggle("is-copied", ok);
  window.setTimeout(() => {
    if (span) span.textContent = original;
    btn.classList.remove("is-copied");
  }, 1700);
}

function initCopy() {
  $$("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const block = btn.closest(".code-block");
      const code = block?.querySelector("pre code")?.textContent ?? "";
      const ok = await copyText(code.replace(/\n$/, ""));
      markCopied(btn, ok, "复制");
    });
  });

  $$("[data-copy-cmd]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const wrap = btn.closest(".cta-command");
      const code = wrap?.querySelector("code")?.textContent ?? "go build -o bin/mote ./cmd/mote";
      const ok = await copyText(code.trim());
      markCopied(btn, ok, "复制");
    });
  });
}

function initMobileMenu() {
  const toggle = $(".nav-toggle");
  const menu = $("#mobile-menu");
  if (!toggle || !menu) return;

  const setOpen = (open: boolean) => {
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", open ? "false" : "true");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
    document.body.classList.toggle("nav-open", open);
    const label = toggle.querySelector(".nav-toggle-label");
    if (label) label.textContent = open ? "关闭" : "菜单";
  };

  toggle.addEventListener("click", () => {
    setOpen(!menu.classList.contains("is-open"));
  });
  $$("a", menu).forEach((a) =>
    a.addEventListener("click", () => {
      setOpen(false);
    }),
  );
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("is-open")) {
      setOpen(false);
      toggle.focus();
    }
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 960 && menu.classList.contains("is-open")) setOpen(false);
  });
}

export function escapeHtml(s: string): string {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
