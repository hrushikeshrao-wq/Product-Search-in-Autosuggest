(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  window.ThomasAnalytics.bindPanel();

  const suggest = window.mountThomasSuggest({
    input: $("#home-search-input"),
    suggestEl: $("#home-suggest"),
    form: $("#home-search-form"),
    root: ".hero-search",
    base: ".",
  });

  const optionKey = "thomas-suggest-option";
  const urlOption = new URLSearchParams(window.location.search).get("option");

  function syncOptionUrl(option) {
    const params = new URLSearchParams(window.location.search);
    params.set("option", option);
    const query = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}?${query}${window.location.hash}`);
  }

  function applySuggestOption(next, typeQuery) {
    const option = next === "2" || next === "3" ? next : "1";
    sessionStorage.setItem(optionKey, option);
    suggest.setLayout(option);
    $$("[data-suggest-option]").forEach((button) => {
      const selected = button.dataset.suggestOption === option;
      button.setAttribute("aria-pressed", selected ? "true" : "false");
      button.classList.toggle("is-selected", selected);
    });
    syncOptionUrl(option);
    if (typeQuery) suggest.typeQuery("bearings");
  }

  $$("[data-suggest-option]").forEach((button) => {
    button.addEventListener("click", () => applySuggestOption(button.dataset.suggestOption, true));
  });

  const storedOption = sessionStorage.getItem(optionKey);
  const initialOption = urlOption === "1" || urlOption === "2" || urlOption === "3"
    ? urlOption
    : storedOption === "2" || storedOption === "3" ? storedOption : "1";
  applySuggestOption(initialOption, false);
  window.setTimeout(() => suggest.typeQuery("bearings"), 400);

  $$("[data-quick-search]").forEach((button) => {
    button.addEventListener("click", () => {
      const params = new URLSearchParams({
        q: button.dataset.quickSearch,
        tab: "suppliers",
        source: "popular_chip",
      });
      window.location.href = `./products/?${params.toString()}`;
    });
  });

  function toast(message) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-visible");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("is-visible"), 2200);
  }

  function closeNavMenus() {
    $$("[data-nav-panel]").forEach((panel) => {
      panel.hidden = true;
    });
    $$(".nav-link[aria-expanded='true']").forEach((button) => button.setAttribute("aria-expanded", "false"));
  }

  function openNavMenu(id) {
    closeNavMenus();
    const panel = $(`[data-nav-panel="${id}"]`);
    const trigger = $(`.nav-link[data-nav-menu="${id}"]`);
    if (!panel || !trigger) return;
    panel.hidden = false;
    trigger.setAttribute("aria-expanded", "true");
  }

  function closeMobileMenu() {
    const menu = $("#mobile-menu");
    const toggle = $('[data-action="toggle-mobile-menu"]');
    if (menu) menu.hidden = true;
    if (toggle) toggle.setAttribute("aria-expanded", "false");
  }

  document.addEventListener("click", (event) => {
    const toastBtn = event.target.closest("[data-toast]");
    if (toastBtn && !toastBtn.closest(".hero-search")) {
      event.preventDefault();
      toast(toastBtn.getAttribute("data-toast"));
    }

    if (event.target.closest('[data-action="toggle-mobile-menu"]')) {
      const menu = $("#mobile-menu");
      const toggle = $('[data-action="toggle-mobile-menu"]');
      const willOpen = menu?.hidden;
      if (menu) menu.hidden = !willOpen;
      toggle?.setAttribute("aria-expanded", willOpen ? "true" : "false");
      if (willOpen) closeNavMenus();
      return;
    }

    const mobileSection = event.target.closest('[data-action="toggle-mobile-section"]');
    if (mobileSection) {
      const expanded = mobileSection.getAttribute("aria-expanded") === "true";
      mobileSection.setAttribute("aria-expanded", expanded ? "false" : "true");
      const panel = $(`[data-mobile-panel="${mobileSection.dataset.section}"]`);
      if (panel) panel.hidden = expanded;
      return;
    }

    const navTrigger = event.target.closest(".nav-link[data-nav-menu]");
    if (navTrigger) {
      const id = navTrigger.getAttribute("data-nav-menu");
      const isOpen = navTrigger.getAttribute("aria-expanded") === "true";
      if (isOpen) closeNavMenus();
      else openNavMenu(id);
      return;
    }

    if (!event.target.closest("[data-nav-root]") && !event.target.closest("#mobile-menu")) {
      closeNavMenus();
    }
  });

  const navRoot = $("[data-nav-root]");
  if (navRoot) {
    navRoot.addEventListener("mouseover", (event) => {
      const trigger = event.target.closest(".nav-link[data-nav-menu]");
      if (!trigger || window.matchMedia("(max-width: 1100px)").matches) return;
      openNavMenu(trigger.getAttribute("data-nav-menu"));
    });
    navRoot.addEventListener("mouseleave", () => {
      if (window.matchMedia("(max-width: 1100px)").matches) return;
      closeNavMenus();
    });
  }

  window.addEventListener("resize", () => {
    if (window.matchMedia("(min-width: 1101px)").matches) closeMobileMenu();
  });
})();
