import api from "./api.js";

// The home page's hand-picked sections ("deals" | "providers"), in admin order.
async function getSection(section) {
  return api.get(`/featured/${section}`);
}

const featured = { getSection };
export default featured;
