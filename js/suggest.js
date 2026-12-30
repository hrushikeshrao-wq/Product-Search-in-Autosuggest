/* Autosuggest dropdown.
   The left column stays in the keystroke path. Product rows are read from the
   enabled-family index for the highlighted refinement and omitted when that
   query has no matches. */
window.mountThomasSuggest = function mountThomasSuggest(options) {
  const input = options.input;
  const suggestEl = options.suggestEl;
  const form = options.form;
  const base = options.base || ".";
  const clearBtn = form.querySelector("[data-clear-search]");
  const DEBOUNCE_MS = 60;
  let layout = options.layout === "2" || options.layout === "3" ? options.layout : "1";
  const icons = {
    search: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.75"/><path d="M20 20l-3.5-3.5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>`,
    company: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 20h16M6 20V9l6-4 6 4v11M10 20v-5h4v5" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
  };

  let activeIndex = -1;
  let flatItems = [];
  let timer = 0;
  let settleTimer = 0;
  let requestId = 0;
  let lastImpressionKey = "";
  let pinnedPreview = null;
  let pinnedSub = null;
  let open = false;
  const paneHeightByLayout = { "2": 0, "3": 0 };

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function productArt(product) {
    if (product && product.image) {
      const src = product.image.startsWith("http") ? product.image : `${base}/${product.image}`;
      return `<span class="direct-card__art direct-card__art--photo"><img src="${src}" alt=""></span>`;
    }
    const kind = typeof product === "string" ? product : product?.kind;
    const svg = {
      ball: `<circle cx="36" cy="36" r="18" stroke="currentColor" stroke-width="2.2"/><circle cx="36" cy="36" r="7" stroke="currentColor" stroke-width="2.2"/>`,
      roller: `<rect x="16" y="24" width="40" height="24" rx="12" stroke="currentColor" stroke-width="2.2"/><path d="M28 24v24M36 24v24M44 24v24" stroke="currentColor" stroke-width="1.6"/>`,
      needle: `<rect x="12" y="28" width="48" height="16" rx="8" stroke="currentColor" stroke-width="2.2"/>`,
      thrust: `<ellipse cx="36" cy="28" rx="20" ry="7" stroke="currentColor" stroke-width="2.2"/><ellipse cx="36" cy="44" rx="20" ry="7" stroke="currentColor" stroke-width="2.2"/>`,
      pillow: `<path d="M16 46V34a8 8 0 0 1 8-8h24a8 8 0 0 1 8 8v12" stroke="currentColor" stroke-width="2.2"/><circle cx="36" cy="40" r="7" stroke="currentColor" stroke-width="2.2"/>`,
      spherical: `<circle cx="36" cy="36" r="18" stroke="currentColor" stroke-width="2.2"/><ellipse cx="36" cy="36" rx="18" ry="7" stroke="currentColor" stroke-width="1.8"/>`,
    };
    return `<span class="direct-card__art" aria-hidden="true"><svg viewBox="0 0 72 72" fill="none">${svg[kind] || svg.ball}</svg></span>`;
  }

  function markBearings(value) {
    return escapeHtml(value).replace(/bearings?/gi, (word) => `<strong class="suggest-hit">${word}</strong>`);
  }

  function syncClear() {
    if (!clearBtn) return;
    clearBtn.hidden = input.value.length === 0;
  }

  function productIcon(kind) {
    const paths = {
      gear: `<path d="M14.7 3.2h-3.4l-.4 2.1a6.2 6.2 0 0 0-1.5.9L7.2 5.1 5.1 7.2l1.1 2.2a6.2 6.2 0 0 0 0 1.8L5.1 13.4l2.1 2.1 2.2-1.1a6.2 6.2 0 0 0 1.5.9l.4 2.1h3.4l.4-2.1a6.2 6.2 0 0 0 1.5-.9l2.2 1.1 2.1-2.1-1.1-2.2a6.2 6.2 0 0 0 0-1.8l1.1-2.2-2.1-2.1-2.2 1.1a6.2 6.2 0 0 0-1.5-.9l-.4-2.1z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><circle cx="13" cy="10.7" r="2.1" stroke="currentColor" stroke-width="1.4"/>`,
      target: `<circle cx="12" cy="12" r="7.2" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="2.3" fill="currentColor"/>`,
      refresh: `<path d="M18.5 12a6.5 6.5 0 1 1-1.9-4.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M18.6 4.2V8h-3.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`,
      cube: `<path d="M12 3.2 19 6.6v6.8L12 16.8 5 13.4V6.6L12 3.2z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 10.2v6.6M12 10.2 5 6.6M12 10.2l7-3.6" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>`,
    };
    return `<span class="suggest-pico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none">${paths[kind] || paths.gear}</svg></span>`;
  }

  function companyMark(company) {
    if (company.mark && company.mark !== "building") {
      return `<span class="co-mark co-mark--brand">${escapeHtml(company.mark)}</span>`;
    }
    return `<span class="co-mark">${icons.company}</span>`;
  }

  function pushItem(item) {
    const index = flatItems.length;
    flatItems.push(item);
    return index;
  }

  function currentPreview(result) {
    const refinements = result.refinements || [];
    const pinned = refinements.find((item) => item.id === pinnedPreview);
    if (pinned) return pinned;
    const withProducts = refinements.filter((item) => item.products.length);
    return withProducts[withProducts.length - 1] || refinements[0] || null;
  }

  function visibleResult(result) {
    const preview = currentPreview(result);
    return {
      ...result,
      products: preview?.products || [],
      productTotal: preview?.productTotal || 0,
      family: preview?.family || null,
      previewLabel: preview?.label || result.query,
    };
  }

  function productsPane(preview, focusProductId) {
    let html = `<div class="suggest-products" role="group" aria-label="Products for ${escapeHtml(preview.label)}">`;
    html += `<div class="suggest-products__head">
      <p class="suggest-products__kicker">Products for</p>
      <p class="suggest-products__query">${escapeHtml(preview.label)}</p>
    </div>`;
    html += `<div class="suggest-products__list">`;
    preview.products.forEach((product, rank) => {
      const index = pushItem({
        type: "product",
        label: product.name,
        destination: "product",
        product,
        rank,
        family: preview.family?.id || product.familyId,
        queryLabel: preview.label,
        productTotal: preview.productTotal,
      });
      const showFind = focusProductId ? product.id === focusProductId : rank === 0;
      const findIndex = showFind
        ? pushItem({
            type: "find_suppliers",
            label: product.name,
            destination: "suppliers",
            product,
            rank,
            family: preview.family?.id || product.familyId,
            queryLabel: preview.label,
          })
        : -1;
      html += `<div class="suggest-product${showFind ? " is-find" : ""}" role="option" id="${input.id}-opt-${index}" data-index="${index}">
        ${productIcon(product.icon)}
        <span class="suggest-product__body">
          <span class="suggest-product__name">${markBearings(product.name)}</span>
          <span class="suggest-product__meta">${escapeHtml(product.summary)}</span>
        </span>
        <span class="suggest-product__aside">
          <span class="suggest-product__count">${product.suppliers.toLocaleString()} suppliers</span>
          ${showFind ? `<button type="button" class="suggest-product__find" id="${input.id}-opt-${findIndex}" data-index="${findIndex}">Find suppliers</button>` : ""}
        </span>
      </div>`;
    });
    html += `</div>`;
    const allIndex = pushItem({
      type: "product_view_all",
      label: preview.label,
      destination: "products",
      productTotal: preview.productTotal,
      family: preview.family?.id || "",
      queryLabel: preview.label,
    });
    html += `<div class="suggest-products__foot">
      <button type="button" class="suggest-textlink" role="option" id="${input.id}-opt-${allIndex}" data-index="${allIndex}">View all ${preview.productTotal.toLocaleString()} products</button>
      <span class="suggest-products__hint">↑↓ to browse</span>
    </div></div>`;
    return html;
  }

  function resolveSubcategory(result, preview) {
    const groups = [];
    (result.refinements || []).forEach((refinement) => {
      (refinement.subcategories || []).forEach((sub) => groups.push({ ...sub, parentId: refinement.id }));
    });
    if (!groups.length || pinnedSub === "") return null;
    const chosen = groups.find((sub) => sub.id === pinnedSub);
    if (chosen) return chosen;
    const underPreview = groups.filter((sub) => sub.parentId === preview?.id);
    return underPreview[0] || groups[0];
  }

  function directProducts(sub) {
    let html = `<div class="suggest-direct" role="group" aria-label="Products for ${escapeHtml(sub.label)}">`;
    html += `<div class="suggest-products__head">
      <p class="suggest-products__kicker">Products for</p>
      <p class="suggest-products__query">${markBearings(sub.label)}</p>
    </div>`;
    html += `<div class="suggest-direct__list">`;
    sub.products.forEach((product, rank) => {
      const index = pushItem({
        type: "product",
        label: product.name,
        destination: "product",
        product,
        rank,
        family: product.familyId,
        queryLabel: sub.label,
      });
      const specs = product.specs || [];
      const category = specs.find(([name]) => name === "Type")?.[1] || "";
      const facts = specs.filter(([name]) => name !== "Type").slice(0, 3);
      const factLabel = { "Outside diameter": "OD", "Body material": "Material" };
      html += `<div class="direct-card" role="option" id="${input.id}-opt-${index}" data-index="${index}">
        ${productArt(product)}
        <span class="direct-card__body">
          <span class="direct-card__name">${markBearings(product.name)}</span>
          <span class="direct-card__supplier">${escapeHtml(product.supplier)}</span>
          <span class="direct-card__meta">
            <span class="direct-card__loc">${escapeHtml(product.location)}</span>
            <span class="direct-card__role">${escapeHtml(product.role || "Manufacturer")}*</span>
          </span>
          <span class="direct-card__summary">${escapeHtml(product.summary)}</span>
          <span class="direct-card__facts">
            ${facts.map(([name, value]) => `<span><em>${escapeHtml(factLabel[name] || name)}</em><strong>${escapeHtml(value)}</strong></span>`).join("")}
          </span>
          ${category ? `<span class="direct-card__category">${escapeHtml(category)}</span>` : ""}
        </span>
      </div>`;
    });
    html += `</div></div>`;
    return html;
  }

  function subcategoryPane(refinement, activeSub) {
    const subs = refinement.subcategories || [];
    let html = `<div class="suggest-subpane" role="group" aria-label="Subcategories for ${escapeHtml(refinement.label)}">`;
    html += `<div class="suggest-products__head">
      <p class="suggest-products__kicker">Subcategories for</p>
      <p class="suggest-products__query">${markBearings(refinement.label)}</p>
    </div>`;
    html += `<div class="suggest-subs">`;
    subs.forEach((sub) => {
      const subIndex = pushItem({
        type: "subcategory",
        label: sub.label,
        destination: "products",
        subcategoryId: sub.id,
        refinementId: refinement.id,
        queryLabel: sub.label,
      });
      const on = activeSub && activeSub.id === sub.id;
      html += `<button type="button" class="suggest-sub${on ? " is-preview" : ""}" role="option" id="${input.id}-opt-${subIndex}" data-index="${subIndex}" data-subcategory="${escapeHtml(sub.id)}" data-parent="${escapeHtml(refinement.id)}">
        <span class="suggest-sub__label">${markBearings(sub.label)}</span>
        <span class="suggest-sub__count">${sub.products.length}</span>
      </button>`;
    });
    html += `</div>`;
    if (activeSub && activeSub.parentId === refinement.id) html += directProducts(activeSub);
    html += `</div>`;
    return html;
  }

  function render(result, trackNow = true, nextActive = null) {
    const focusItem = typeof nextActive === "number" ? flatItems[nextActive] : null;
    const focusProductId =
      focusItem && (focusItem.type === "product" || focusItem.type === "find_suppliers") ? focusItem.product.id : null;
    flatItems = [];
    syncClear();
    const preview = result.mode === "results" ? currentPreview(result) : null;
    if (preview) pinnedPreview = preview.id;
    let html = "";

    if (result.mode === "popular") {
      html += `<div class="suggest-section" role="group" aria-label="Popular terms">`;
      html += `<p class="suggest-section__label">Popular terms</p>`;
      result.popular.forEach((label) => {
        const index = pushItem({ type: "popular_term", label, destination: "suppliers" });
        html += `<button type="button" class="suggest-item" role="option" id="${input.id}-opt-${index}" data-index="${index}">
          <span class="suggest-item__icon">${icons.search}</span>
          <span class="suggest-item__body"><span class="suggest-item__title">${markBearings(label)}</span></span>
        </button>`;
      });
      html += `</div>`;
    } else {
      const showProducts = Boolean(preview && preview.products.length);
      const stacked = layout === "2";
      const subsRight = layout === "3";
      const activeSubPreview = stacked || subsRight ? resolveSubcategory(result, preview) : null;
      const rightSubs = subsRight && Boolean(preview && (preview.subcategories || []).length);
      const shellClass = stacked
        ? `suggest-stack${activeSubPreview ? " suggest-stack--direct" : ""}`
        : subsRight
          ? `suggest-opt3${rightSubs ? "" : " suggest-opt3--solo"}`
          : `suggest-split${showProducts ? "" : " suggest-split--solo"}`;
      html += `<div class="${shellClass}">`;
      html += `<div class="suggest-side">`;

      const activeSub = stacked || subsRight ? resolveSubcategory(result, preview) : null;
      (result.refinements || []).forEach((refinement) => {
        const subs = refinement.subcategories || [];
        const firstSub = subs[0]?.id || "";
        const index = pushItem({
          type: "refinement",
          label: refinement.label,
          destination: "suppliers",
          refinementId: refinement.id,
          firstSubId: firstSub,
        });
        const previewing = refinement.id === preview?.id;
        html += `<button type="button" class="suggest-refine${previewing ? " is-preview" : ""}" role="option" id="${input.id}-opt-${index}" data-index="${index}" data-preview="${escapeHtml(refinement.id)}" data-first-sub="${escapeHtml(firstSub)}">
          <span class="suggest-refine__icon">${icons.search}</span>
          <span class="suggest-refine__label">${markBearings(refinement.label)}</span>
        </button>`;
        if (stacked && subs.length) {
          html += `<div class="suggest-subs" role="group" aria-label="Subcategories for ${escapeHtml(refinement.label)}">`;
          subs.forEach((sub) => {
            const subIndex = pushItem({
              type: "subcategory",
              label: sub.label,
              destination: "products",
              subcategoryId: sub.id,
              refinementId: refinement.id,
              queryLabel: sub.label,
            });
            const on = activeSub && activeSub.id === sub.id;
            html += `<button type="button" class="suggest-sub${on ? " is-preview" : ""}" role="option" id="${input.id}-opt-${subIndex}" data-index="${subIndex}" data-subcategory="${escapeHtml(sub.id)}" data-parent="${escapeHtml(refinement.id)}">
              <span class="suggest-sub__label">${markBearings(sub.label)}</span>
              <span class="suggest-sub__count">${sub.products.length}</span>
            </button>`;
          });
          html += `</div>`;
        }
      });

      if (stacked && showProducts && !activeSub) html += productsPane(preview, focusProductId);

      if (result.categories.length) {
        html += `<div class="suggest-block">`;
        html += `<p class="suggest-kicker">Categories</p><div class="suggest-chips">`;
        result.categories.forEach((category) => {
          const index = pushItem({ type: "category", label: category.label, destination: "suppliers" });
          html += `<button type="button" class="suggest-chip" role="option" id="${input.id}-opt-${index}" data-index="${index}">${markBearings(category.label)}</button>`;
        });
        html += `</div></div>`;
      }

      if (result.companies.length) {
        html += `<div class="suggest-block">`;
        html += `<p class="suggest-kicker">Companies</p>`;
        result.companies.forEach((company) => {
          const index = pushItem({
            type: "company",
            label: company.label,
            destination: "suppliers",
            companyId: company.id,
          });
          html += `<button type="button" class="suggest-company" role="option" id="${input.id}-opt-${index}" data-index="${index}">
            ${companyMark(company)}
            <span class="suggest-company__body">
              <span class="suggest-company__name">${markBearings(company.label)}</span>
              <span class="suggest-company__meta">${escapeHtml(company.location)}</span>
            </span>
          </button>`;
        });
        const allCompanies = pushItem({
          type: "companies_view_all",
          label: result.query,
          destination: "suppliers",
        });
        html += `<button type="button" class="suggest-textlink" role="option" id="${input.id}-opt-${allCompanies}" data-index="${allCompanies}">View all companies named '${markBearings(result.query)}'</button>`;
        html += `</div>`;
      }

      html += `</div>`;

      if (!stacked && !subsRight && showProducts) html += productsPane(preview, focusProductId);
      if (stacked && activeSub) html += directProducts(activeSub);
      if (rightSubs) html += subcategoryPane(preview, activeSub);

      html += `</div>`;
    }

    suggestEl.dataset.layout = layout;
    suggestEl.innerHTML = html;
    suggestEl.hidden = false;
    fitDropdown();
    input.setAttribute("aria-expanded", "true");
    if (focusProductId) {
      const match = flatItems.findIndex((item) => item.type === "product" && item.product.id === focusProductId);
      if (match >= 0) nextActive = match;
    }
    if (typeof nextActive === "number" && nextActive >= 0 && nextActive < flatItems.length) activeIndex = nextActive;
    else if (trackNow) activeIndex = -1;
    else if (activeIndex >= flatItems.length) activeIndex = -1;
    open = true;
    syncActive();
    window.clearTimeout(settleTimer);
    const shown = visibleResult(result);
    if (trackNow) trackShown(shown);
    else settleTimer = window.setTimeout(() => trackPreview(shown), 160);
  }

  function measureTwoTilePane() {
    const pane = suggestEl.querySelector(".suggest-subpane") || suggestEl.querySelector(".suggest-stack--direct > .suggest-direct");
    const list = pane?.querySelector(".suggest-direct__list");
    const cards = pane ? [...pane.querySelectorAll(".direct-card")] : [];
    if (!pane || !list || !cards.length) return 0;
    let chrome = 0;
    const addChrome = (parent) => {
      [...parent.children].forEach((child) => {
        if (child.classList.contains("suggest-direct")) addChrome(child);
        else if (!child.classList.contains("suggest-direct__list")) chrome += child.offsetHeight;
      });
    };
    addChrome(pane);
    const directStyle = getComputedStyle(list.parentElement);
    chrome += (parseFloat(directStyle.paddingTop) || 0) + (parseFloat(directStyle.paddingBottom) || 0);
    const style = getComputedStyle(list);
    const gap = parseFloat(style.rowGap || style.gap) || 0;
    const padTop = parseFloat(style.paddingTop) || 0;
    const tile = Math.max(...cards.map((card) => card.offsetHeight));
    return chrome + padTop + tile * 2 + gap;
  }

  function fitDropdown() {
    if (layout !== "2" && layout !== "3") {
      suggestEl.style.height = "";
      suggestEl.style.maxHeight = "";
      return;
    }
    if (!paneHeightByLayout[layout]) paneHeightByLayout[layout] = measureTwoTilePane();
    const paneHeight = paneHeightByLayout[layout];
    if (!paneHeight) return;
    const borderY = suggestEl.offsetHeight - suggestEl.clientHeight;
    suggestEl.style.maxHeight = "none";
    suggestEl.style.height = `${paneHeight + borderY}px`;
    const rect = suggestEl.getBoundingClientRect();
    const pastFold = rect.bottom - (window.innerHeight - 20);
    if (pastFold > 0) suggestEl.style.height = `${Math.max(0, rect.height - pastFold)}px`;
  }

  function trackShown(result) {
    window.ThomasAnalytics.track("Search Autosuggest Shown", {
      query: result.query,
      suggestion_counts: {
        products: result.products.length,
        refinements: (result.refinements || []).length,
        popular_terms: result.mode === "popular" ? result.popular.length : result.terms.length,
        categories: result.categories.length,
        companies: result.companies.length,
      },
      has_products: result.products.length > 0,
      preview_label: result.previewLabel || "",
      product_latency_ms: result.productLatencyMs,
      layout: layout === "3" ? "option_3" : layout === "2" ? "option_2" : "option_1",
      scoped_to: "enabled_product_search_families",
    });
    trackPreview(result);
  }

  function trackPreview(result) {
    if (!result.products.length) return;
    const key = `${result.previewLabel}|${result.products.map((item) => item.id).join(",")}`;
    if (key === lastImpressionKey) return;
    lastImpressionKey = key;
    window.ThomasAnalytics.track("Search Autosuggest Product Results Viewed", {
      query: result.query,
      preview_label: result.previewLabel || result.query,
      family_id: result.family?.id || result.products[0].familyId,
      family_label: result.family?.label || "",
      result_count: result.productTotal,
      shown_count: result.products.length,
      product_ids: result.products.map((item) => item.id),
      product_latency_ms: result.productLatencyMs,
      within_latency_budget: result.productLatencyMs < 150,
    });
  }

  function closeSuggest() {
    suggestEl.hidden = true;
    suggestEl.innerHTML = "";
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
    activeIndex = -1;
    flatItems = [];
    open = false;
  }

  function syncActive() {
    suggestEl.querySelectorAll("[data-index]").forEach((el) => {
      const on = Number(el.dataset.index) === activeIndex;
      el.classList.toggle("is-active", on);
      if (on) el.setAttribute("aria-selected", "true");
      else el.removeAttribute("aria-selected");
    });
    if (activeIndex >= 0) input.setAttribute("aria-activedescendant", `${input.id}-opt-${activeIndex}`);
    else input.removeAttribute("aria-activedescendant");
  }

  function hrefFor(item) {
    const params = new URLSearchParams();
    if (item.type === "product") {
      params.set("q", item.queryLabel || item.label);
      params.set("tab", "products");
      params.set("product", item.product.id);
      params.set("source", "autosuggest_product");
      return `${base}/products/?${params.toString()}`;
    }
    if (item.type === "find_suppliers") {
      params.set("q", item.label);
      params.set("tab", "suppliers");
      params.set("source", "autosuggest_find_suppliers");
      return `${base}/products/?${params.toString()}`;
    }
    params.set("q", item.label);
    if (item.type === "subcategory") {
      params.set("q", item.queryLabel || item.label);
      params.set("tab", "products");
      params.set("source", "autosuggest_subcategory");
      return `${base}/products/?${params.toString()}`;
    }
    if (item.type === "product_view_all") {
      params.set("q", item.queryLabel || item.label);
      params.set("tab", "products");
      params.set("source", "autosuggest_view_all");
    } else if (item.type === "company") {
      params.set("tab", "suppliers");
      params.set("source", "autosuggest_company");
      if (item.companyId) params.set("company", item.companyId);
    } else if (item.type === "companies_view_all") {
      params.set("tab", "suppliers");
      params.set("source", "autosuggest_companies");
    } else if (item.type === "category") {
      params.set("tab", "suppliers");
      params.set("source", "autosuggest_category");
    } else if (item.type === "popular_term") {
      params.set("tab", "suppliers");
      params.set("source", "autosuggest_popular_term");
    } else if (item.type === "refinement") {
      params.set("tab", "suppliers");
      params.set("source", "autosuggest_refinement");
    } else {
      params.set("tab", "suppliers");
      params.set("source", "autosuggest_search");
    }
    return `${base}/products/?${params.toString()}`;
  }

  function selectItem(item, position) {
    if (!item) return;
    const query = input.value.trim();
    window.ThomasAnalytics.track("Search Autosuggest Clicked", {
      query,
      suggestion_type: item.type,
      suggestion_label: item.label,
      position,
      destination: item.destination,
    });
    if (item.type === "product" || item.type === "product_view_all" || item.type === "find_suppliers") {
      window.ThomasAnalytics.track("Search Autosuggest Product Clicked", {
        query,
        preview_label: item.queryLabel || "",
        product_id: item.product?.id || "",
        product_name: item.product?.name || item.label,
        family_id: item.family || item.product?.familyId || "",
        rank: item.rank ?? "",
        result_count: item.productTotal || "",
        click_target: item.type === "product" ? "product" : item.type === "find_suppliers" ? "find_suppliers" : "see_all",
        destination_url: hrefFor(item),
      });
    }
    window.location.href = hrefFor(item);
  }

  function paint(trackNow, nextActive) {
    const id = ++requestId;
    const query = input.value;
    const result = window.ThomasCatalog.suggest(query);
    if (id !== requestId) return;
    render(result, trackNow, nextActive);
  }

  function schedule() {
    window.clearTimeout(timer);
    const query = input.value;
    // Terms paint on the debounce. The product index read is cancelled when a
    // newer keystroke arrives, so a slow product lookup cannot block typing.
    timer = window.setTimeout(() => {
      const id = ++requestId;
      const result = window.ThomasCatalog.suggest(query);
      if (id !== requestId) return;
      render(result, true);
    }, DEBOUNCE_MS);
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (open && activeIndex >= 0 && flatItems[activeIndex]) {
      selectItem(flatItems[activeIndex], activeIndex);
      return;
    }
    const query = input.value.trim();
    if (!query) {
      input.focus();
      pinnedPreview = null;
      render(window.ThomasCatalog.suggest(""));
      return;
    }
    window.ThomasAnalytics.track("Search Autosuggest Clicked", {
      query,
      suggestion_type: "search_submit",
      suggestion_label: query,
      position: -1,
      destination: "suppliers",
    });
    const params = new URLSearchParams({ q: query, tab: "suppliers", source: "search_submit" });
    window.location.href = `${base}/products/?${params.toString()}`;
  });

  input.addEventListener("focus", () => {
    window.clearTimeout(timer);
    paint(true);
  });

  input.addEventListener("input", () => {
    pinnedPreview = null;
    pinnedSub = null;
    lastImpressionKey = "";
    syncClear();
    schedule();
  });

  clearBtn?.addEventListener("click", () => {
    input.value = "";
    pinnedPreview = null;
    lastImpressionKey = "";
    syncClear();
    input.focus();
    render(window.ThomasCatalog.suggest(""));
  });

  input.addEventListener("keydown", (event) => {
    if (!open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      paint(false);
    }
    if (!open) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!flatItems.length) return;
      const delta = event.key === "ArrowDown" ? 1 : -1;
      let next = activeIndex;
      for (let step = 0; step < flatItems.length; step += 1) {
        next = (next + delta + flatItems.length) % flatItems.length;
        if (flatItems[next]?.type !== "find_suppliers") break;
      }
      activeIndex = next;
      const item = flatItems[activeIndex];
      if (item?.type === "refinement") {
        pinnedPreview = item.refinementId;
        pinnedSub = item.firstSubId || "";
        paint(false, activeIndex);
        return;
      }
      if (item?.type === "subcategory") {
        pinnedPreview = item.refinementId;
        pinnedSub = item.subcategoryId;
        paint(false, activeIndex);
        return;
      }
      syncActive();
      if (item?.type === "product" || item?.type === "find_suppliers") paint(false, activeIndex);
    } else if (event.key === "Escape") {
      event.preventDefault();
      closeSuggest();
    } else if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      selectItem(flatItems[activeIndex], activeIndex);
    }
  });

  suggestEl.addEventListener("mousedown", (event) => {
    event.preventDefault();
  });

  suggestEl.addEventListener("mouseover", (event) => {
    const subEl = event.target.closest("[data-subcategory]");
    if (subEl) {
      const id = subEl.getAttribute("data-subcategory");
      const parent = subEl.getAttribute("data-parent");
      if (!id || (id === pinnedSub && parent === pinnedPreview)) return;
      pinnedSub = id;
      if (parent) pinnedPreview = parent;
      paint(false);
      return;
    }
    const el = event.target.closest("[data-preview]");
    if (!el) return;
    const id = el.getAttribute("data-preview");
    if (!id || id === pinnedPreview) return;
    pinnedPreview = id;
    if (layout === "2" || layout === "3") pinnedSub = el.getAttribute("data-first-sub") || "";
    paint(false);
  });

  suggestEl.addEventListener("click", (event) => {
    const itemEl = event.target.closest("[data-index]");
    if (!itemEl) return;
    const index = Number(itemEl.dataset.index);
    selectItem(flatItems[index], index);
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(options.root)) closeSuggest();
  });

  window.addEventListener("resize", () => {
    if (open) fitDropdown();
  });

  syncClear();

  function setLayout(next) {
    layout = next === "2" || next === "3" ? next : "1";
    suggestEl.dataset.layout = layout;
    if (open) paint(true);
  }

  return { closeSuggest, typeQuery: typeInto, setLayout };

  function typeInto(text) {
    window.clearTimeout(timer);
    input.focus();
    pinnedPreview = null;
    lastImpressionKey = "";
    let i = 0;
    const step = () => {
      i += 1;
      input.value = text.slice(0, i);
      syncClear();
      render(window.ThomasCatalog.suggest(input.value), false);
      if (i < text.length) window.setTimeout(step, 55);
      else render(window.ThomasCatalog.suggest(input.value), true);
    };
    input.value = "";
    window.setTimeout(step, 40);
  }
};
