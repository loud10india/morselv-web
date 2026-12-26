/**
 * GA4 conversion events use the existing gtag configuration in index.html.
 * No new tracker or cookie is installed. Page views are already recorded.
 * Event data is limited to public catalogue/role IDs and labels, selected
 * categories, and contact method; never submit contact details or raw searches.
 */
const hasWindow = typeof window !== "undefined";

let started = false;

/** Call once at start-up. */
export function initTracking() {
  if (!hasWindow || started) return;
  started = true;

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

// Our event name → GA4 event.
const EVENTS = {
  lead: "generate_lead",
  business_enquiry: "generate_lead",
  registration: "sign_up",
  job_application: "job_application",
  contact: "contact",
  view_content: "view_item",
  search: "search",
};

/**
 * Records a conversion. `data` uses our own field names:
 *   { type: "deal" | "provider", id, name, category, method, search_term }
 */
export function track(name, data = {}) {
  if (!hasWindow) return;
  const ev = EVENTS[name];
  if (!ev) return;
  try {
    if (window.gtag) {
      window.gtag("event", ev, {
        lead_type: name === "business_enquiry" ? "business" : name === "lead" ? data.type : undefined,
        item_id: data.id ? String(data.id) : undefined,
        item_name: name === "search" ? data.name : undefined,
        item_category: data.category,
        method: data.method,
        search_term: data.search_term,
      });
    }
  } catch {
    /* ignore */
  }
}
