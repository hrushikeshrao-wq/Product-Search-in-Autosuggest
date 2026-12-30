/* Segment events for product results inside search autosuggest.
   window.analytics.track matches the Segment browser snippet shape. */
window.ThomasAnalytics = (() => {
  const STORAGE_KEY = "thomas-segment-events";
  const MAX_EVENTS = 40;
  let events = [];

  try {
    events = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(events)) events = [];
  } catch {
    events = [];
  }

  function track(event, properties) {
    const record = {
      event,
      properties: properties || {},
      timestamp: new Date().toISOString(),
    };
    events.unshift(record);
    events = events.slice(0, MAX_EVENTS);
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(events));
    } catch {
      /* prototype log is best-effort */
    }
    if (window.analytics && typeof window.analytics.track === "function") {
      window.analytics.track(event, record.properties);
    }
    render();
    return record;
  }

  window.analytics = window.analytics || {};
  const prior = window.analytics.track;
  window.analytics.track = function segmentTrack(event, properties) {
    if (typeof prior === "function" && prior !== segmentTrack) {
      prior.call(window.analytics, event, properties);
    }
  };

  function render() {
    const list = document.getElementById("event-log-list");
    const count = document.getElementById("event-count");
    if (count) count.textContent = String(events.length);
    if (!list) return;
    if (!events.length) {
      list.innerHTML = `<li class="event-log__empty">Events appear here as you type and select suggestions.</li>`;
      return;
    }
    list.innerHTML = events
      .map((record) => {
        const props = Object.entries(record.properties)
          .map(([key, value]) => `<div><code>${escapeHtml(key)}</code> ${escapeHtml(formatValue(value))}</div>`)
          .join("");
        const time = record.timestamp.slice(11, 19);
        return `<li>
          <p class="event-log__name">${escapeHtml(record.event)}</p>
          <p class="event-log__time">${time}</p>
          <div class="event-log__props">${props}</div>
        </li>`;
      })
      .join("");
  }

  function formatValue(value) {
    if (Array.isArray(value)) return value.join(", ");
    if (value && typeof value === "object") return JSON.stringify(value);
    return String(value);
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function bindPanel() {
    const open = document.getElementById("open-events");
    const close = document.getElementById("close-events");
    const panel = document.getElementById("event-log");
    open?.addEventListener("click", () => {
      if (!panel) return;
      panel.hidden = false;
      open.setAttribute("aria-expanded", "true");
    });
    close?.addEventListener("click", () => {
      if (!panel) return;
      panel.hidden = true;
      open?.setAttribute("aria-expanded", "false");
    });
    render();
  }

  return { track, bindPanel, events: () => events.slice() };
})();
