(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const params = new URLSearchParams(window.location.search);
  const query = params.get("q") || "Bearings";
  const source = params.get("source") || "direct";
  const requestedTab = params.get("tab") === "products" ? "products" : "suppliers";
  const selectedId = params.get("product") || "";
  const companyId = params.get("company") || "";

  const input = $("#srp-search-input");
  input.value = query;

  window.ThomasAnalytics.bindPanel();
  const suggest = window.mountThomasSuggest({
    input,
    suggestEl: $("#srp-suggest"),
    form: $("#srp-search-form"),
    root: ".site-search",
    base: "..",
  });

  const optionKey = "thomas-suggest-option";
  const urlOption = params.get("option");
  function syncOptionUrl(option) {
    const next = new URLSearchParams(window.location.search);
    next.set("option", option);
    window.history.replaceState(null, "", `${window.location.pathname}?${next.toString()}${window.location.hash}`);
  }
  function applySuggestOption(next) {
    const option = next === "2" || next === "3" ? next : "1";
    sessionStorage.setItem(optionKey, option);
    suggest.setLayout(option);
    document.querySelectorAll("[data-suggest-option]").forEach((button) => {
      const selected = button.dataset.suggestOption === option;
      button.setAttribute("aria-pressed", selected ? "true" : "false");
      button.classList.toggle("is-selected", selected);
    });
    syncOptionUrl(option);
  }
  document.querySelectorAll("[data-suggest-option]").forEach((button) => {
    button.addEventListener("click", () => {
      applySuggestOption(button.dataset.suggestOption);
      window.setTimeout(() => suggest.typeQuery("bearings"), 0);
    });
  });
  const storedOption = sessionStorage.getItem(optionKey);
  const initialOption = urlOption === "1" || urlOption === "2" || urlOption === "3"
    ? urlOption
    : storedOption === "2" || storedOption === "3" ? storedOption : "1";
  applySuggestOption(initialOption);

  const allProducts = window.ThomasCatalog.productsFor(query);
  const suppliers = window.ThomasCatalog.suppliersFor(query);
  const hasProducts = allProducts.length > 0;
  let tab = requestedTab === "products" && hasProducts ? "products" : "suppliers";
  const activeSpecs = new Set();
  const compareIds = new Set();

  const specOptions = [...new Set(allProducts.map((item) => item.specs.find((spec) => spec[0] === "Type")?.[1]).filter(Boolean))];

  function toast(message) {
    const el = $("#toast");
    el.textContent = message;
    el.classList.add("is-visible");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("is-visible"), 2200);
  }

  function art(kind) {
    const svg = {
      ball: `<circle cx="36" cy="36" r="20" stroke="#0E6AED" stroke-width="2.4"/><circle cx="36" cy="36" r="8" stroke="#0E6AED" stroke-width="2.4"/>`,
      roller: `<rect x="16" y="22" width="40" height="28" rx="14" stroke="#0E6AED" stroke-width="2.4"/><path d="M28 22v28M36 22v28M44 22v28" stroke="#0E6AED" stroke-width="1.8"/>`,
      needle: `<rect x="12" y="28" width="48" height="16" rx="8" stroke="#0E6AED" stroke-width="2.4"/>`,
      thrust: `<ellipse cx="36" cy="26" rx="22" ry="8" stroke="#0E6AED" stroke-width="2.4"/><ellipse cx="36" cy="46" rx="22" ry="8" stroke="#0E6AED" stroke-width="2.4"/>`,
      pillow: `<path d="M14 46V32a8 8 0 0 1 8-8h28a8 8 0 0 1 8 8v14" stroke="#0E6AED" stroke-width="2.4"/><circle cx="36" cy="40" r="8" stroke="#0E6AED" stroke-width="2.4"/>`,
      spherical: `<circle cx="36" cy="36" r="20" stroke="#0E6AED" stroke-width="2.4"/><ellipse cx="36" cy="36" rx="20" ry="8" stroke="#0E6AED" stroke-width="2"/>`,
      valve: `<path d="M36 14v16M24 14h24M20 34h32l-6 18H26l-6-18z" stroke="#0E6AED" stroke-width="2.4" stroke-linejoin="round"/>`,
      pump: `<rect x="18" y="26" width="28" height="26" rx="3" stroke="#0E6AED" stroke-width="2.4"/><path d="M32 26V16h16v12" stroke="#0E6AED" stroke-width="2.4"/>`,
    };
    return `<svg viewBox="0 0 72 72" aria-hidden="true">${svg[kind] || svg.ball}</svg>`;
  }

  function filteredProducts() {
    if (!activeSpecs.size) return allProducts;
    return allProducts.filter((item) =>
      [...activeSpecs].every((spec) => item.specs.some((pair) => pair[1] === spec) || item.summary.includes(spec) || item.name.includes(spec))
    );
  }

  function renderHeading() {
    $("#srp-title").textContent = query;
    $("#srp-kicker").textContent = tab === "products" ? "Product Search" : "Supplier discovery";
    const productLabel = hasProducts ? `${allProducts.length} products` : "No product matches";
    const supplierLabel = `${suppliers.length} supplier${suppliers.length === 1 ? "" : "s"}`;
    $("#srp-counts").textContent = `${productLabel} · ${supplierLabel}`;
    $("#tab-product-count").textContent = hasProducts ? String(allProducts.length) : "0";
    $("#tab-supplier-count").textContent = String(suppliers.length);
    $("#tab-products").hidden = !hasProducts;
    $("#tab-products").setAttribute("aria-selected", tab === "products" ? "true" : "false");
    $("#tab-suppliers").setAttribute("aria-selected", tab === "suppliers" ? "true" : "false");
    $("#panel-products").hidden = tab !== "products";
    $("#panel-suppliers").hidden = tab !== "suppliers";
    $("#spec-bar").hidden = tab !== "products";
    document.title = `${query} — Thomasnet ${tab === "products" ? "Product Search" : "Suppliers"}`;
  }

  function renderSpecs() {
    $("#spec-chips").innerHTML = specOptions
      .map((spec) => `<button type="button" class="spec-chip${activeSpecs.has(spec) ? " is-on" : ""}" data-spec="${escapeAttr(spec)}">${escapeHtml(spec)}</button>`)
      .join("");
  }

  function renderProducts() {
    const items = filteredProducts();
    const grid = $("#product-grid");
    if (!items.length) {
      grid.innerHTML = `<p class="empty-note">No products match these specs. Clear a filter to see the rest of the ${escapeHtml(query)} results.</p>`;
      return;
    }
    grid.innerHTML = items
      .map((item) => `<article class="product-card${item.id === selectedId ? " is-selected" : ""}" id="product-${item.id}">
        <div class="product-card__art">${art(item.kind)}</div>
        <h2>${escapeHtml(item.name)}</h2>
        <p>${escapeHtml(item.summary)}</p>
        <p>${escapeHtml(item.supplier)} · ${escapeHtml(item.location)}</p>
        <div class="product-card__actions">
          <label class="compare-check"><input type="checkbox" data-compare="${item.id}" ${compareIds.has(item.id) ? "checked" : ""}/> Compare</label>
          <button type="button" data-open-product="${item.id}">View product</button>
        </div>
      </article>`)
      .join("");
    const selected = document.getElementById(`product-${selectedId}`);
    selected?.scrollIntoView({ block: "center" });
  }

  function renderSuppliers() {
    const list = $("#supplier-list");
    if (!suppliers.length) {
      list.innerHTML = `<p class="empty-note">No suppliers matched ${escapeHtml(query)}.</p>`;
      return;
    }
    list.innerHTML = suppliers
      .map((company) => `<article class="supplier-card${company.id === companyId ? " is-selected" : ""}">
        <div>
          <h2>${escapeHtml(company.label)}</h2>
          <p>${escapeHtml(company.location)}</p>
          <p>${escapeHtml(company.about)}</p>
        </div>
        <button type="button" data-contact="${escapeAttr(company.label)}">Contact supplier</button>
      </article>`)
      .join("");
  }

  function renderCompareBar() {
    const bar = $("#compare-bar");
    bar.hidden = tab !== "products";
    $("#compare-label").textContent = compareIds.size < 2 ? "Select 2 products to compare" : `${compareIds.size} products selected`;
    $("#compare-open").disabled = compareIds.size < 2;
  }

  function openDetail(id) {
    const item = window.ThomasCatalog.productById(id);
    if (!item) return;
    $("#detail-title").textContent = item.name;
    $("#detail-supplier").textContent = `${item.supplier} · ${item.location}`;
    $("#detail-specs").innerHTML = item.specs.map(([name, value]) => `<dt>${escapeHtml(name)}</dt><dd>${escapeHtml(value)}</dd>`).join("");
    $("#detail-contact").onclick = () => toast(`Contact request started for ${item.supplier}`);
    $("#detail-sheet").hidden = false;
  }

  function openCompare() {
    const items = [...compareIds].map((id) => window.ThomasCatalog.productById(id)).filter(Boolean).slice(0, 2);
    $("#compare-grid").innerHTML = items
      .map((item) => `<div class="compare-col"><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(item.supplier)}</p>${item.specs.map(([name, value]) => `<div><span>${escapeHtml(name)}</span><strong>${escapeHtml(value)}</strong></div>`).join("")}</div>`)
      .join("");
    $("#compare-sheet").hidden = false;
  }

  function showIntro() {
    const seen = sessionStorage.getItem("thomas-product-intro-seen");
    const fromSuggest = source === "autosuggest_view_all" || source === "autosuggest_product";
    if (tab === "products" && fromSuggest && !seen && !selectedId) {
      $("#product-intro").hidden = false;
      sessionStorage.setItem("thomas-product-intro-seen", "1");
    }
  }

  function showZero() {
    if (hasProducts || requestedTab !== "products") return;
    $("#zero-title").textContent = `No products match ${query}`;
    $("#zero-lead").textContent = "We took you to Discover Suppliers instead. The Products tab is hidden for this search because it would be empty.";
    $("#zero-products").textContent = "0";
    $("#zero-suppliers").textContent = suppliers.length.toLocaleString();
    $("#zero-reason").textContent = "Not in the catalog yet. This search is outside the enabled Product Search families, or no indexed product matches the spec.";
    $("#zero-help").textContent = "Suppliers can still help. These companies can quote the request even when a product record is not listed.";
    $("#zero-intro").hidden = false;
  }

  function escapeHtml(value) {
    return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function escapeAttr(value) {
    return escapeHtml(value).replace(/"/g, "&quot;");
  }

  document.addEventListener("click", (event) => {
    const tabBtn = event.target.closest("[data-tab]");
    if (tabBtn && !tabBtn.hidden) {
      tab = tabBtn.dataset.tab;
      renderHeading();
      renderCompareBar();
      return;
    }
    const spec = event.target.closest("[data-spec]");
    if (spec) {
      const value = spec.dataset.spec;
      if (activeSpecs.has(value)) activeSpecs.delete(value);
      else activeSpecs.add(value);
      renderSpecs();
      renderProducts();
      return;
    }
    const openBtn = event.target.closest("[data-open-product]");
    if (openBtn) {
      openDetail(openBtn.dataset.openProduct);
      return;
    }
    const contact = event.target.closest("[data-contact]");
    if (contact) toast(`Contact request started for ${contact.dataset.contact}`);
    const closer = event.target.closest("[data-close]");
    if (closer) document.getElementById(closer.dataset.close).hidden = true;
  });

  document.addEventListener("change", (event) => {
    const box = event.target.closest("[data-compare]");
    if (!box) return;
    if (box.checked) {
      if (compareIds.size >= 2) {
        box.checked = false;
        toast("Compare two products at a time");
        return;
      }
      compareIds.add(box.dataset.compare);
    } else {
      compareIds.delete(box.dataset.compare);
    }
    renderCompareBar();
  });

  $("#compare-open").addEventListener("click", openCompare);
  $("#compare-clear").addEventListener("click", () => {
    compareIds.clear();
    renderProducts();
    renderCompareBar();
  });

  renderHeading();
  renderSpecs();
  renderProducts();
  renderSuppliers();
  renderCompareBar();
  showZero();
  showIntro();
  if (selectedId && tab === "products") openDetail(selectedId);

  window.ThomasAnalytics.track("Product Search Viewed", {
    query,
    tab,
    source,
    product_id: selectedId,
    product_count: allProducts.length,
    supplier_count: suppliers.length,
    products_tab_visible: hasProducts,
  });

})();
