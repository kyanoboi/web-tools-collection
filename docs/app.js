(function () {
  "use strict";

  const data = window.RESOURCES_DATA;
  if (!data) {
    console.error("RESOURCES_DATA not loaded.");
    return;
  }

  const STORAGE_KEYS = {
    lang: "wtc_lang",
    theme: "wtc_theme",
    bookmarks: "wtc_bookmarks",
  };

  const I18N = {
    en: {
      pageTitle: "KORE · High-Signal Web Index",
      brandTitle: "KORE",
      brandSub: "HIGH-SIGNAL WEB INDEX",
      langSwitch: "中文",
      submit: "+ SUBMIT",
      star: "★ Star",
      heroPill: `INDEX ONLINE · ${data.items.length} NODES · ${data.meta.updated}`,
      heroTitle: "Signal over noise. Tools built for speed.",
      heroDesc:
        "A precision-indexed grid of AI systems, open-source engines, and sharp web utilities — filterable in milliseconds.",
      searchPlaceholder: "Query tools, stacks, domains, tags...",
      tagLabel: "TAGS:",
      reset: "RESET",
      all: "ALL",
      featured: "⚡ CORE",
      saved: "🔖 SAVED",
      sortCurated: "DEFAULT",
      sortFeatured: "CORE FIRST",
      sortName: "A → Z",
      showing: (n, total) => `MATCHED ${n} / ${total} NODES`,
      statsResources: "NODES",
      statsOss: "OPEN SOURCE",
      statsCats: "SECTORS",
      statsSaved: "SAVED",
      pickBadge: "CORE",
      emptyTitle: "ZERO SIGNALS MATCHED",
      emptyDesc: "Refine your query or clear active filters.",
      footerText: 'SOURCE: <code>data/resources.json</code> // MIT LICENSE',
      bookmarkAdd: "Save node",
      bookmarkRemove: "Remove saved node",
    },
    zh: {
      pageTitle: "奇点索引 · KORE",
      brandTitle: "奇点索引",
      brandSub: "KORE // 高能网络工具索引",
      langSwitch: "EN",
      submit: "+ 提交节点",
      star: "★ Star",
      heroPill: `INDEX ONLINE · ${data.items.length} 个节点 · ${data.meta.updated}`,
      heroTitle: "穿越信息噪声，直达高能工具",
      heroDesc: "精选 AI 系统、开源引擎与高能网页工具，毫秒级检索、多维标签筛选，即开即用。",
      searchPlaceholder: "检索工具、域名、技术栈或标签...",
      tagLabel: "标签:",
      reset: "重置",
      all: "全部",
      featured: "⚡ 核心",
      saved: "🔖 收藏",
      sortCurated: "默认序",
      sortFeatured: "核心优先",
      sortName: "A → Z",
      showing: (n, total) => `命中 ${n} / ${total} 个节点`,
      statsResources: "节点",
      statsOss: "开源",
      statsCats: "分区",
      statsSaved: "收藏",
      pickBadge: "核心",
      emptyTitle: "未检索到匹配节点",
      emptyDesc: "试试其他关键词，或清空筛选条件。",
      footerText: '数据源: <code>data/resources.json</code> // MIT LICENSE',
      bookmarkAdd: "收藏节点",
      bookmarkRemove: "取消收藏",
    },
  };

  // Tech-tinted neon-safe palette for tinted monogram badges
  const PALETTE_DARK = [
    "#22d3ee",
    "#818cf8",
    "#34d399",
    "#38bdf8",
    "#a78bfa",
    "#60a5fa",
    "#2dd4bf",
    "#c084fc",
  ];

  const PALETTE_LIGHT = [
    "#0284c7",
    "#4f46e5",
    "#059669",
    "#0891b2",
    "#7c3aed",
    "#2563eb",
    "#0d9488",
    "#9333ea",
  ];

  function detectLang() {
    const saved = localStorage.getItem(STORAGE_KEYS.lang);
    if (saved === "en" || saved === "zh") return saved;
    return (navigator.language || "").toLowerCase().startsWith("zh") ? "zh" : "en";
  }

  function detectTheme() {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    if (saved === "dark" || saved === "light") return saved;
    return "dark";
  }

  function loadBookmarks() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.bookmarks) || "[]");
      return new Set(Array.isArray(raw) ? raw : []);
    } catch {
      return new Set();
    }
  }

  function saveBookmarks(set) {
    localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify([...set]));
  }

  const state = {
    lang: detectLang(),
    theme: detectTheme(),
    cat: "all",
    tags: new Set(),
    query: "",
    sort: "curated",
    bookmarks: loadBookmarks(),
  };

  const el = {
    langToggle: document.getElementById("langToggle"),
    themeToggle: document.getElementById("themeToggle"),
    brandTitle: document.getElementById("brandTitle"),
    brandSub: document.getElementById("brandSub"),
    submitLink: document.getElementById("submitLink"),
    githubLink: document.getElementById("githubLink"),
    heroPill: document.getElementById("heroPill"),
    heroTitle: document.getElementById("heroTitle"),
    heroDesc: document.getElementById("heroDesc"),
    searchInput: document.getElementById("searchInput"),
    clearSearch: document.getElementById("clearSearch"),
    statsRow: document.getElementById("statsRow"),
    catPills: document.getElementById("catPills"),
    tagFilterLabel: document.getElementById("tagFilterLabel"),
    tagPills: document.getElementById("tagPills"),
    resetFilters: document.getElementById("resetFilters"),
    resultsCount: document.getElementById("resultsCount"),
    sortSelect: document.getElementById("sortSelect"),
    cardsGrid: document.getElementById("cardsGrid"),
    emptyState: document.getElementById("emptyState"),
    emptyTitle: document.getElementById("emptyTitle"),
    emptyDesc: document.getElementById("emptyDesc"),
    emptyReset: document.getElementById("emptyReset"),
    footerText: document.getElementById("footerText"),
  };

  const catLookup = Object.fromEntries(data.categories.map((c) => [c.id, c]));
  const indexLookup = new Map(data.items.map((it, idx) => [it.url, String(idx + 1).padStart(3, "0")]));

  function getDomain(url) {
    try {
      const host = new URL(url).hostname.toLowerCase();
      return host.startsWith("www.") ? host.slice(4) : host;
    } catch {
      return url;
    }
  }

  function hashColor(str) {
    const palette = state.theme === "dark" ? PALETTE_DARK : PALETTE_LIGHT;
    let h = 0;
    for (let i = 0; i < str.length; i++) {
      h = (h * 31 + str.charCodeAt(i)) >>> 0;
    }
    return palette[h % palette.length];
  }

  function monogramChar(name) {
    const clean = (name || "?").trim();
    return clean.charAt(0).toUpperCase();
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (ch) => {
      switch (ch) {
        case "&": return "&amp;";
        case "<": return "&lt;";
        case ">": return "&gt;";
        case '"': return "&quot;";
        case "'": return "&#39;";
        default: return ch;
      }
    });
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    el.themeToggle.textContent = state.theme === "dark" ? "☀️" : "🌙";
    localStorage.setItem(STORAGE_KEYS.theme, state.theme);
  }

  function applyStaticText() {
    const t = I18N[state.lang];
    document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";
    document.title = t.pageTitle;
    el.brandTitle.textContent = t.brandTitle;
    el.brandSub.textContent = t.brandSub;
    el.langToggle.textContent = t.langSwitch;
    el.submitLink.textContent = t.submit;
    el.githubLink.querySelector("span").textContent = t.star;
    el.heroPill.textContent = t.heroPill;
    el.heroTitle.textContent = t.heroTitle;
    el.heroDesc.textContent = t.heroDesc;
    el.searchInput.placeholder = t.searchPlaceholder;
    el.tagFilterLabel.textContent = t.tagLabel;
    el.resetFilters.textContent = t.reset;
    el.emptyTitle.textContent = t.emptyTitle;
    el.emptyDesc.textContent = t.emptyDesc;
    el.emptyReset.textContent = t.reset;
    el.footerText.innerHTML = t.footerText;

    el.sortSelect.options[0].textContent = t.sortCurated;
    el.sortSelect.options[1].textContent = t.sortFeatured;
    el.sortSelect.options[2].textContent = t.sortName;
  }

  function renderStats() {
    const t = I18N[state.lang];
    const total = data.items.length;
    const oss = data.items.filter((i) => i.tags.includes("oss")).length;
    el.statsRow.innerHTML = `
      <span class="stat-item"><strong>${total}</strong> ${t.statsResources}</span>
      <span class="stat-item"><strong>${oss}</strong> ${t.statsOss}</span>
      <span class="stat-item"><strong>${data.categories.length}</strong> ${t.statsCats}</span>
      <span class="stat-item"><strong>${state.bookmarks.size}</strong> ${t.statsSaved}</span>
    `;
  }

  function renderCatPills() {
    const t = I18N[state.lang];
    const counts = {
      all: data.items.length,
      featured: data.items.filter((i) => i.featured).length,
      saved: data.items.filter((i) => state.bookmarks.has(i.url)).length,
    };
    data.categories.forEach((c) => {
      counts[c.id] = data.items.filter((i) => i.cat === c.id).length;
    });

    const buttons = [
      { id: "all", label: t.all, count: counts.all },
      { id: "featured", label: t.featured, count: counts.featured },
      { id: "saved", label: t.saved, count: counts.saved },
      ...data.categories.map((c) => ({
        id: c.id,
        label: `${c.icon} ${c["name_" + state.lang]}`,
        count: counts[c.id],
      })),
    ];

    el.catPills.innerHTML = buttons
      .map(
        (b) => `
        <button type="button" class="pill ${state.cat === b.id ? "active" : ""}" data-cat="${escapeHtml(b.id)}">
          <span>${escapeHtml(b.label)}</span>
          <span class="count">${String(b.count).padStart(2, "0")}</span>
        </button>`
      )
      .join("");
  }

  function renderTagPills() {
    const html = Object.entries(data.tags)
      .map(([id, meta]) => {
        const active = state.tags.has(id) ? "active" : "";
        return `<button type="button" class="tag-pill ${active}" data-tag="${escapeHtml(id)}">${escapeHtml(meta[state.lang])}</button>`;
      })
      .join("");
    el.tagPills.innerHTML = html;
  }

  function getFilteredItems() {
    const q = state.query.trim().toLowerCase();
    let list = data.items.filter((it) => {
      if (state.cat === "featured" && !it.featured) return false;
      if (state.cat === "saved" && !state.bookmarks.has(it.url)) return false;
      if (state.cat !== "all" && state.cat !== "featured" && state.cat !== "saved" && it.cat !== state.cat) {
        return false;
      }
      for (const tag of state.tags) {
        if (!it.tags.includes(tag)) return false;
      }
      if (q) {
        const cat = catLookup[it.cat];
        const tagText = it.tags.map((tid) => `${tid} ${data.tags[tid].en} ${data.tags[tid].zh}`).join(" ");
        const haystack = [
          it.name_en,
          it.name_zh,
          it.desc_en,
          it.desc_zh,
          it.url,
          cat ? cat.name_en : "",
          cat ? cat.name_zh : "",
          tagText,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (state.sort === "featured") {
      list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
    } else if (state.sort === "name") {
      const k = "name_" + state.lang;
      list = [...list].sort((a, b) => a[k].localeCompare(b[k], state.lang === "zh" ? "zh-CN" : "en"));
    }
    return list;
  }

  function renderCards() {
    const t = I18N[state.lang];
    const items = getFilteredItems();
    const hasFilter = state.cat !== "all" || state.tags.size > 0 || state.query.trim() !== "";
    el.resetFilters.classList.toggle("hidden", !hasFilter);
    el.clearSearch.classList.toggle("hidden", state.query === "");
    el.resultsCount.textContent = t.showing(items.length, data.items.length);

    if (items.length === 0) {
      el.cardsGrid.innerHTML = "";
      el.emptyState.classList.remove("hidden");
      return;
    }

    el.emptyState.classList.add("hidden");
    const nameKey = "name_" + state.lang;
    const descKey = "desc_" + state.lang;

    el.cardsGrid.innerHTML = items
      .map((it) => {
        const name = it[nameKey];
        const desc = it[descKey];
        const domain = getDomain(it.url);
        const cat = catLookup[it.cat];
        const saved = state.bookmarks.has(it.url);
        const nodeId = indexLookup.get(it.url) || "000";
        const color = hashColor(domain);
        const badges = [];
        if (it.featured) {
          badges.push(`<span class="badge badge-featured">⚡ ${escapeHtml(t.pickBadge)}</span>`);
        }
        it.tags.forEach((tid) => {
          const cls = tid === "oss" ? "badge badge-oss" : "badge";
          badges.push(`<span class="${cls}">${escapeHtml(data.tags[tid][state.lang])}</span>`);
        });

        return `
          <article class="card ${it.featured ? "featured" : ""}">
            <div class="card-head">
              <div class="card-title-wrap">
                <span class="monogram" style="color:${color}" aria-hidden="true">${escapeHtml(monogramChar(name))}</span>
                <div class="card-title-meta">
                  <a class="card-title" href="${escapeHtml(it.url)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(name)}">
                    <span class="card-title-label">${escapeHtml(name)}</span>
                    <span class="card-launch" aria-hidden="true">↗</span>
                  </a>
                  <span class="card-domain">${escapeHtml(domain)}</span>
                </div>
              </div>
              <button
                type="button"
                class="bookmark-btn ${saved ? "saved" : ""}"
                data-bookmark="${escapeHtml(it.url)}"
                title="${escapeHtml(saved ? t.bookmarkRemove : t.bookmarkAdd)}"
                aria-label="${escapeHtml(saved ? t.bookmarkRemove : t.bookmarkAdd)}"
              >${saved ? "★" : "☆"}</button>
            </div>
            <p class="card-desc">${escapeHtml(desc)}</p>
            <div class="card-foot">
              <div class="card-tags">${badges.join("")}</div>
              <div class="card-meta-right">
                <span class="node-id">#${nodeId}</span>
                <span class="card-cat">${escapeHtml(cat ? cat.icon : "")}</span>
              </div>
            </div>
          </article>`;
      })
      .join("");
  }

  function renderAll() {
    applyTheme();
    applyStaticText();
    renderStats();
    renderCatPills();
    renderTagPills();
    renderCards();
  }

  function resetAllFilters() {
    state.cat = "all";
    state.tags.clear();
    state.query = "";
    el.searchInput.value = "";
    renderCatPills();
    renderTagPills();
    renderCards();
  }

  // Events
  el.langToggle.addEventListener("click", () => {
    state.lang = state.lang === "en" ? "zh" : "en";
    localStorage.setItem(STORAGE_KEYS.lang, state.lang);
    renderAll();
  });

  el.themeToggle.addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    applyTheme();
    renderCards();
  });

  el.searchInput.addEventListener("input", (e) => {
    state.query = e.target.value;
    renderCards();
  });

  el.clearSearch.addEventListener("click", () => {
    state.query = "";
    el.searchInput.value = "";
    el.searchInput.focus();
    renderCards();
  });

  el.catPills.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-cat]");
    if (!btn) return;
    state.cat = btn.dataset.cat;
    renderCatPills();
    renderCards();
  });

  el.tagPills.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-tag]");
    if (!btn) return;
    const tag = btn.dataset.tag;
    if (state.tags.has(tag)) state.tags.delete(tag);
    else state.tags.add(tag);
    renderTagPills();
    renderCards();
  });

  el.cardsGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-bookmark]");
    if (!btn) return;
    const url = btn.dataset.bookmark;
    if (state.bookmarks.has(url)) state.bookmarks.delete(url);
    else state.bookmarks.add(url);
    saveBookmarks(state.bookmarks);
    renderStats();
    renderCatPills();
    renderCards();
  });

  el.sortSelect.addEventListener("change", (e) => {
    state.sort = e.target.value;
    renderCards();
  });

  el.resetFilters.addEventListener("click", resetAllFilters);
  el.emptyReset.addEventListener("click", resetAllFilters);

  document.addEventListener("keydown", (e) => {
    const activeTag = document.activeElement?.tagName?.toLowerCase();
    if ((e.key === "/" && activeTag !== "input" && activeTag !== "textarea") || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) {
      e.preventDefault();
      el.searchInput.focus();
    } else if (e.key === "Escape" && document.activeElement === el.searchInput) {
      el.searchInput.blur();
    }
  });

  renderAll();
})();
