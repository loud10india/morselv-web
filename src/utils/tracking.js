/**
 * Conversion and audience tracking: Meta (Facebook) Pixel and Google
 * Analytics 4 events.
 *
 * - GA4 (gtag, set up in index.html) receives the conversion events below.
 *   Page views are already recorded by GA4's enhanced measurement, so none
 *   are sent from here.
 * - Meta Pixel loads only when VITE_META_PIXEL_ID is set at build time, and
 *   only after the page has loaded, like gtag. Calls made before that are
 *   queued by the standard stub, so nothing is lost.
 *
 * No personal data (names, emails, phone numbers, messages) is ever sent;
 * events carry only what was converted on (a deal or provider ID and name,
 * a category, a search term).
 */
const META_PIXEL_ID = (import.meta.env.VITE_META_PIXEL_ID || "").trim();

const hasWindow = typeof window !== "undefined";

function loadMetaPixel(id) {
  /* eslint-disable */
  // Meta's standard base code (queue stub), with the library load deferred.
  !(function (f, b, e, v, n) {
    if (f.fbq) return;
    n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = !0;
    n.version = "2.0";
    n.queue = [];
    const load = () => {
      const t = b.createElement(e);
      t.async = !0;
      t.src = v;
      b.head.appendChild(t);
    };
    if (b.readyState === "complete") load();
    else f.addEventListener("load", load, { once: true });
  })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
  /* eslint-enable */
  window.fbq("init", id);
  window.fbq("track", "PageView");
}

let started = false;

/** Call once at start-up. */
export function initTracking() {
  if (!hasWindow || started) return;
  started = true;
  if (META_PIXEL_ID) loadMetaPixel(META_PIXEL_ID);

  // Contact links anywhere on the site (header, footer, help page, the
  // floating WhatsApp button, package enquiries) count as contact intent.
  document.addEventListener(
    "click",
    (e) => {
      const a = e.target?.closest?.("a[href]");
      if (!a) return;
      const href = a.getAttribute("href") || "";
      const method = href.startsWith("tel:")
        ? "phone"
        : href.startsWith("mailto:")
        ? "email"
        : /^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)
        ? "whatsapp"
        : null;
      if (method) track("contact", { method });
    },
    { capture: true }
  );
}

let lastPath = null;
/** SPA navigation. The first page view is sent by the pixel's own start-up. */
export function trackPageView(path) {
  if (!hasWindow) return;
  if (lastPath === null) {
    lastPath = path;
    return;
  }
  if (path === lastPath) return;
  lastPath = path;
  if (window.fbq && META_PIXEL_ID) window.fbq("track", "PageView");
}

// Our event name → Meta standard event and GA4 event.
const EVENTS = {
  lead: { meta: "Lead", ga: "generate_lead" },
  business_enquiry: { meta: "Lead", ga: "generate_lead" },
  registration: { meta: "CompleteRegistration", ga: "sign_up" },
  job_application: { meta: "SubmitApplication", ga: "job_application" },
  contact: { meta: "Contact", ga: "contact" },
  view_content: { meta: "ViewContent", ga: "view_item" },
  search: { meta: "Search", ga: "search" },
};

/**
 * Records a conversion. `data` uses our own field names:
 *   { type: "deal" | "provider", id, name, category, method, search_term }
 */
export function track(name, data = {}) {
  if (!hasWindow) return;
  const ev = EVENTS[name];
  if (!ev) return;
  const content = data.id
    ? { content_ids: [String(data.id)], content_type: data.type || "product", content_name: data.name, content_category: data.category }
    : { content_name: data.name, content_category: data.category };
  const meta = {
    ...Object.fromEntries(Object.entries(content).filter(([, v]) => v !== undefined && v !== null && v !== "")),
    ...(name === "business_enquiry" ? { content_name: "business_enquiry" } : {}),
    ...(data.search_term ? { search_string: data.search_term } : {}),
    ...(data.method ? { content_category: `contact_${data.method}` } : {}),
  };
  try {
    if (META_PIXEL_ID && window.fbq) window.fbq("track", ev.meta, meta);
  } catch {
    /* never let tracking break the page */
  }
  try {
    if (window.gtag) {
      window.gtag("event", ev.ga, {
        lead_type: name === "business_enquiry" ? "business" : name === "lead" ? data.type : undefined,
        item_id: data.id ? String(data.id) : undefined,
        item_name: data.name,
        item_category: data.category,
        method: data.method,
        search_term: data.search_term,
      });
    }
  } catch {
    /* ignore */
  }
}
