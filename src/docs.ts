import { initShared, escapeHtml } from "./shared";

initShared();
initSidebar();
initSearch();
initTocSpy();

/* ------------------------------ Sidebar drawer ---------------------------- */

function initSidebar() {
  const sidebar = document.getElementById("docs-sidebar");
  const backdrop = document.querySelector<HTMLElement>("[data-docs-backdrop]");
  if (!sidebar) return;
  const setOpen = (open: boolean) => {
    sidebar.classList.toggle("is-open", open);
    if (backdrop) backdrop.hidden = !open;
    document.body.classList.toggle("modal-open", open);
  };
  document.querySelectorAll<HTMLElement>("[data-sidebar-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => setOpen(true));
  });
  document.querySelectorAll<HTMLElement>("[data-sidebar-close]").forEach((btn) => {
    btn.addEventListener("click", () => setOpen(false));
  });
  backdrop?.addEventListener("click", () => setOpen(false));
  sidebar.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && sidebar.classList.contains("is-open")) setOpen(false);
  });
}

/* --------------------------------- Search --------------------------------- */

interface SearchEntry {
  page: string;
  title: string;
  url: string;
  heading?: string;
  text: string;
}

function initSearch() {
  const modal = document.getElementById("search-modal");
  const input = document.getElementById("search-input") as HTMLInputElement | null;
  const resultsEl = document.getElementById("search-results");
  const countEl = document.getElementById("search-count");
  if (!modal || !input || !resultsEl) return;

  let index: SearchEntry[] | null = null;
  let loading: Promise<void> | null = null;
  let results: SearchEntry[] = [];
  let selected = 0;
  let lastFocus: HTMLElement | null = null;

  const loadIndex = (): Promise<void> => {
    if (index) return Promise.resolve();
    if (!loading) {
      loading = fetch("/assets/search-index.json")
        .then((r) => r.json())
        .then((data: SearchEntry[]) => {
          index = Array.isArray(data) ? data : [];
        })
        .catch(() => {
          index = [];
        });
    }
    return loading;
  };

  const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const tokenize = (q: string) =>
    q
      .toLowerCase()
      .split(/\s+/)
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 6);

  const highlight = (text: string, tokens: string[]) => {
    let out = escapeHtml(text);
    tokens.forEach((t) => {
      if (!t) return;
      try {
        const re = new RegExp(`(${escapeRegExp(escapeHtml(t))})`, "gi");
        out = out.replace(re, "<mark>$1</mark>");
      } catch {
        /* ignore invalid pattern */
      }
    });
    return out;
  };

  const snippetFor = (entry: SearchEntry, tokens: string[]) => {
    const lower = entry.text.toLowerCase();
    let pos = -1;
    for (const t of tokens) {
      const p = lower.indexOf(t);
      if (p >= 0 && (pos === -1 || p < pos)) pos = p;
    }
    if (pos < 0) return entry.text.slice(0, 150) + (entry.text.length > 150 ? "…" : "");
    const start = Math.max(0, pos - 44);
    const end = Math.min(entry.text.length, pos + 132);
    return `${start > 0 ? "…" : ""}${entry.text.slice(start, end)}${end < entry.text.length ? "…" : ""}`;
  };

  const render = (raw: string) => {
    const query = raw.trim();
    const tokens = tokenize(query);
    const data = index || [];

    if (!query) {
      results = data.filter((e) => e.title === e.page).slice(0, 7);
      selected = 0;
      renderList(tokens, "推荐页面");
      return;
    }

    const q = query.toLowerCase();
    const scored = data
      .map((e) => {
        const title = e.title.toLowerCase();
        const page = e.page.toLowerCase();
        const text = e.text.toLowerCase();
        let score = 0;
        if (title.includes(q)) score += 14;
        if (page.includes(q)) score += 9;
        if (text.includes(q)) score += 5 + Math.min(8, text.split(q).length - 1);
        for (const t of tokens) {
          if (title.includes(t)) score += 5;
          if (page.includes(t)) score += 3;
          if (text.includes(t)) score += 1;
        }
        return { e, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map((x) => x.e);

    results = scored;
    selected = 0;
    if (!scored.length) {
      resultsEl.innerHTML = `<div class="search-empty"><span class="se-icon" aria-hidden="true">✦</span><p>没有找到“${escapeHtml(query)}”</p><small>换个关键词试试，例如“沙箱”“rewind”“MCP”</small></div>`;
      if (countEl) countEl.textContent = "0 条结果";
      return;
    }
    renderList(tokens, "");
  };

  const renderList = (tokens: string[], label: string) => {
    const html = results
      .map((e, i) => {
        const snippet = snippetFor(e, tokens);
        return `<a class="search-result${i === selected ? " is-sel" : ""}" href="${escapeHtml(e.url)}" role="option" aria-selected="${i === selected}" data-idx="${i}">
          <span class="sr-top">
            <span class="sr-title">${highlight(e.title, tokens)}</span>
            <span class="sr-page">${escapeHtml(e.page)}</span>
          </span>
          <span class="sr-snippet">${highlight(snippet, tokens)}</span>
        </a>`;
      })
      .join("");
    resultsEl.innerHTML =
      (label ? `<div class="search-group-label mono">${label}</div>` : "") +
      html;
    if (countEl) countEl.textContent = `${results.length} 条结果`;
  };

  const updateSelection = (scroll = true) => {
    resultsEl.querySelectorAll<HTMLElement>(".search-result").forEach((el) => {
      const on = Number(el.dataset.idx) === selected;
      el.classList.toggle("is-sel", on);
      el.setAttribute("aria-selected", on ? "true" : "false");
      if (on && scroll) el.scrollIntoView({ block: "nearest" });
    });
  };

  const openSearch = () => {
    lastFocus = document.activeElement as HTMLElement | null;
    modal.hidden = false;
    document.body.classList.add("modal-open");
    input.value = "";
    render("");
    window.setTimeout(() => input.focus(), 20);
    loadIndex().then(() => {
      if (!modal.hidden && !input.value.trim()) render("");
    });
  };

  const closeSearch = () => {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    input.value = "";
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  };

  document.querySelectorAll<HTMLElement>("[data-search-open]").forEach((btn) => {
    btn.addEventListener("click", openSearch);
  });
  document.querySelectorAll<HTMLElement>("[data-search-close]").forEach((btn) => {
    btn.addEventListener("click", closeSearch);
  });

  input.addEventListener("input", () => {
    if (!index) {
      loadIndex().then(() => render(input.value));
    } else {
      render(input.value);
    }
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!results.length) return;
      selected = (selected + 1) % results.length;
      updateSelection();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!results.length) return;
      selected = (selected - 1 + results.length) % results.length;
      updateSelection();
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = results[selected];
      if (target) {
        modal.hidden = true;
        document.body.classList.remove("modal-open");
        window.location.href = target.url;
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      closeSearch();
    }
  });

  resultsEl.addEventListener("mousemove", (e) => {
    const link = (e.target as HTMLElement).closest<HTMLElement>(".search-result");
    if (!link) return;
    const idx = Number(link.dataset.idx);
    if (Number.isFinite(idx) && idx !== selected) {
      selected = idx;
      updateSelection(false);
    }
  });

  resultsEl.addEventListener("click", (e) => {
    const link = (e.target as HTMLElement).closest<HTMLElement>(".search-result");
    if (link) {
      modal.hidden = true;
      document.body.classList.remove("modal-open");
    }
  });

  window.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (modal.hidden) openSearch();
      else closeSearch();
    } else if (e.key === "Escape" && !modal.hidden) {
      closeSearch();
    }
  });
}

/* --------------------------------- TOC spy -------------------------------- */

function initTocSpy() {
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>("[data-toc-link]"));
  if (!links.length) return;
  const heads = links
    .map((l) => document.getElementById(l.dataset.tocLink || ""))
    .filter((h): h is HTMLElement => Boolean(h));
  if (!heads.length) return;

  let ticking = false;
  const update = () => {
    ticking = false;
    const offset = window.innerWidth > 960 ? 160 : 116;
    let current = heads[0];
    for (const h of heads) {
      if (h.getBoundingClientRect().top <= offset) current = h;
      else break;
    }
    links.forEach((l) => l.classList.toggle("is-active", l.dataset.tocLink === current.id));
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
