import api from "./api.js";

// Live videos in admin order (dashboard → Videos).
async function list() {
  return api.get("/videos");
}

const videos = { list };
export default videos;
