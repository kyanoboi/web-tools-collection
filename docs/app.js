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
      pageTitle: "Kyanoboi's Toolbox",
      brandTitle: "Kyanoboi's Toolbox",
      brandSub: "Personal Toolbox & Web Finds",
      langSwitch: "中文",
      submit: "+ Submit",
      star: "★ Star",
      heroPill: `Living Collection · Updated ${data.meta.updated}`,
      heroTitle: "Useful, fun websites worth keeping.",
      heroDesc:
        "AI tools, open-source apps, and neat corners of the web I stumble across — kept searchable in one place.",
      searchPlaceholder: "Search tools, descriptions, domains, or tags... (Press /)",
      tagLabel: "Tags:",
      reset: "Reset filters",
      all: "All",
      featured: "⭐ Picks",
      saved: "🔖 Saved",
      sortCurated: "Curated order",
      sortFeatured: "Featured first",
      sortName: "Name (A–Z)",
      showing: (n, total) => `Showing ${n} of ${total} resources`,
      statsResources: "Finds",
      statsOss: "Open Source",
      statsCats: "Categories",
      statsSaved: "Saved",
      pickBadge: "Pick",
      emptyTitle: "No matching tools found",
      emptyDesc: "Try a different keyword or clear your active filters.",
      footerText: 'Curated by <strong>kyanoboi</strong> · Powered by <code>data/resources.json</code> · MIT License.',
      bookmarkAdd: "Save bookmark",
      bookmarkRemove: "Remove bookmark",
    },
    zh: {
      pageTitle: "kyanoboi 的百宝箱",
      brandTitle: "kyanoboi 的百宝箱",
      brandSub: "私藏工具与有趣角落",
      langSwitch: "EN",
      submit: "+ 推荐网站",
      star: "★ Star",
      heroPill: `持续收集 · 更新于 ${data.meta.updated}`,
      heroTitle: "好用、有趣，值得留下的网站",
      heroDesc: "平时刷到的 AI 工具、开源软件和奇怪又好玩的网页，顺手收在这里，随搜随用。",
      searchPlaceholder: "搜索名称、简介、域名或标签...（按 / 聚焦）",
      tagLabel: "标签：",
      reset: "重置筛选",
      all: "全部",
      featured: "⭐ 精选",
      saved: "🔖 收藏",
      sortCurated: "默认排序",
      sortFeatured: "精选优先",
      sortName: "名称 (A–Z)",
      showing: (n, total) => `显示 ${n} / ${total} 个收录`,
      statsResources: "私藏收录",
      statsOss: "开源项目",
      statsCats: "分类",
      statsSaved: "我的收藏",
      pickBadge: "精选",
      emptyTitle: "没找到相关网站",
      emptyDesc: "换个关键词试试，或者清空筛选条件。",
      footerText: '由 <strong>kyanoboi</strong> 持续整理 · 数据源 <code>data/resources.json</code> · MIT License。',
      bookmarkAdd: "加入收藏",
      bookmarkRemove: "取消收藏",
    },
  };

  const PALETTE = [
    "#4f46e5",
    "#0284c7",
    "#059669",
    "#7c3aed",
    "#db2777",
    "#ea580c",
    "#0d9488",
    "#2563eb",
  ];

  function detectLang() {
    const saved = localStorage.getItem(STORAGE_KEYS.lang);
    if (saved === "en" || saved === "zh") return saved;
    return (navigator.language || "").toLowerCase().startsWith("zh") ? "zh" : "en";
  }

  function detectTheme() {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    if (saved === "dark" || saved === "light") return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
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

  function getDomain(url) {
    try {
      const host = new URL(url).hostname.toLowerCase();
      return host.startsWith("www.") ? host.slice(4) : host;
    } catch {
      return url;
    }
  }

  function hashColor(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) {
      h = (h * 31 + str.charCodeAt(i)) >>> 0;
    }
    return PALETTE[h % PALETTE.length];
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
      <span><strong>${total}</strong> ${t.statsResources}</span>
      <span>·</span>
      <span><strong>${oss}</strong> ${t.statsOss}</span>
      <span>·</span>
      <span><strong>${data.categories.length}</strong> ${t.statsCats}</span>
      <span>·</span>
      <span><strong>${state.bookmarks.size}</strong> ${t.statsSaved}</span>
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
          <span class="count">${b.count}</span>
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
        const badges = [];
        if (it.featured) {
          badges.push(`<span class="badge badge-featured">★ ${escapeHtml(t.pickBadge)}</span>`);
        }
        it.tags.forEach((tid) => {
          const cls = tid === "oss" ? "badge badge-oss" : "badge";
          badges.push(`<span class="${cls}">${escapeHtml(data.tags[tid][state.lang])}</span>`);
        });

        return `
          <article class="card ${it.featured ? "featured" : ""}">
            <div class="card-head">
              <div class="card-title-wrap">
                <span class="monogram" style="background:${hashColor(domain)}" aria-hidden="true">${escapeHtml(monogramChar(name))}</span>
                <div class="card-title-meta">
                  <a class="card-title" href="${escapeHtml(it.url)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(name)}">${escapeHtml(name)}</a>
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
              <span class="card-cat">${escapeHtml(cat ? cat.icon : "")}</span>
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
