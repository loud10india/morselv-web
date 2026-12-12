// Cloudinary delivery: our uploads are re-encoded on the fly for the viewer
// (q_auto = right quality, vc_auto = best codec the browser plays). Links to
// other hosts, or URLs that already carry a transformation, are left alone.
const PLAIN_UPLOAD = /\/video\/upload\/(v\d+\/)/;

export const deliveryUrl = (url, width) => {
  if (typeof url !== "string" || !url.includes("res.cloudinary.com/") || !PLAIN_UPLOAD.test(url)) return url;
  const t = ["q_auto", "vc_auto", width ? `w_${width},c_limit` : null].filter(Boolean).join(",");
  return url.replace("/video/upload/", `/video/upload/${t}/`);
};

export const fmtDuration = (s) =>
  Number.isFinite(s) && s > 0 ? `${Math.floor(s / 60)}:${String(Math.round(s) % 60).padStart(2, "0")}` : "";
