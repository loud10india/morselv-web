import React, { useEffect, useRef } from "react";
import { deliveryUrl } from "./videoUrls";

/** Full-screen player with sound and controls. Esc, the close button or a click outside closes it. */
function VideoLightbox({ video, onClose }) {
  const closeRef = useRef(null);
  useEffect(() => {
    if (!video) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [video, onClose]);

  if (!video) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4"
      onClick={onClose}
    >
      <div className="relative w-full max-w-[min(92vw,960px)]" onClick={(e) => e.stopPropagation()}>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close video"
          className="absolute -top-11 right-0 rounded-full bg-white/15 px-4 py-1.5 font-montserrat text-sm text-white hover:bg-white/25"
        >
          Close ✕
        </button>
        <video
          key={video.ID}
          src={deliveryUrl(video.videoURL, 1280)}
          poster={video.posterURL || undefined}
          controls
          autoPlay
          playsInline
          className="max-h-[80vh] w-full rounded-xl bg-black"
        />
        <p className="mt-3 font-montserrat text-white text-sm md:text-base">{video.title}</p>
      </div>
    </div>
  );
}

export default VideoLightbox;
