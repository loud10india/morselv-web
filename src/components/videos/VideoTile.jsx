import React, { useEffect, useRef } from "react";
import { deliveryUrl, fmtDuration } from "./videoUrls";

/**
 * A muted, looping preview that plays only while it is on screen (and not at
 * all for visitors who prefer reduced motion), so a strip of 16 videos does
 * not download 16 videos. Clicking opens the full player.
 */
function VideoTile({ video, onOpen, autoplay = true, className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !autoplay) return undefined;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    if (typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [autoplay]);

  const duration = fmtDuration(video.durationSec);
  return (
    <button
      type="button"
      onClick={() => onOpen(video)}
      className={`group relative block w-full overflow-hidden rounded-2xl bg-black text-left shadow-[0_3px_15px_rgba(0,0,0,0.10)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DE9636] ${className}`}
      aria-label={`Play video: ${video.title}`}
    >
      <video
        ref={ref}
        src={deliveryUrl(video.videoURL, 480)}
        poster={video.posterURL || undefined}
        muted
        loop
        playsInline
        preload="none"
        className="aspect-[9/16] w-full object-cover transition duration-300 group-hover:scale-[1.03]"
      />
      <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-3 pt-10">
        <span className="block font-montserrat text-[12px] md:text-[14px] font-semibold leading-snug text-white line-clamp-2">
          {video.title}
        </span>
      </span>
      <span className="pointer-events-none absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/85 text-[#121212]" aria-hidden="true">
        ▶
      </span>
      {duration && (
        <span className="pointer-events-none absolute right-3 top-3 rounded bg-black/70 px-1.5 py-0.5 font-montserrat text-[11px] text-white">
          {duration}
        </span>
      )}
    </button>
  );
}

export default VideoTile;
