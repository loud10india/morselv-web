import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import videosApi from "../../api/videos";
import VideoTile from "../videos/VideoTile";
import VideoLightbox from "../videos/VideoLightbox";

const STRIP = 16;
const STEP_MS = 3000;

/**
 * Home page video strip, above Featured Category: up to 16 videos in a row
 * that scrolls by itself (one tile every few seconds, looping) and can also be
 * swiped or scrolled by hand. Hovering, focusing or touching pauses it.
 * Renders nothing until there is at least one live video.
 */
function VideoStrip() {
  const [videos, setVideos] = useState([]);
  const [open, setOpen] = useState(null);
  const [paused, setPaused] = useState(false);
  const track = useRef(null);

  useEffect(() => {
    let active = true;
    videosApi
      .list()
      .then((res) => active && setVideos(Array.isArray(res?.data) ? res.data.slice(0, STRIP) : []))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const step = useCallback((dir = 1) => {
    const el = track.current;
    if (!el) return;
    const tile = el.querySelector("li");
    const by = tile ? tile.getBoundingClientRect().width : el.clientWidth / 4;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    if (dir > 0 && atEnd) el.scrollTo({ left: 0, behavior: "smooth" });
    else el.scrollBy({ left: dir * by, behavior: "smooth" });
  }, []);

  useEffect(() => {
    if (paused || open || videos.length < 2) return undefined;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    const t = setInterval(() => step(1), STEP_MS);
    return () => clearInterval(t);
  }, [paused, open, videos.length, step]);

  if (!videos.length) return null;
  return (
    <section aria-labelledby="videos-heading" className="bg-[#FBFBFB] pt-10 md:pt-16" data-section="video-strip">
      <div className="w-[90%] max-w-[1300px] mx-auto">
        <div className="flex items-center w-full mb-8 md:mb-12">
          <h2
            id="videos-heading"
            className="sm:text-xl md:text-2xl lg:text-4xl font-bold text-black tracking-wider whitespace-nowrap"
          >
            SPOTLIGHT CATEGORY
          </h2>
          <div className="flex-1 mx-4 h-[2px] bg-black" />
          <Link to="/videos" className="whitespace-nowrap font-montserrat text-sm md:text-base font-semibold text-black hover:underline">
            View All
          </Link>
        </div>
        <div className="relative">
          <ul
            ref={track}
            className="flex list-none gap-3 md:gap-5 overflow-x-auto snap-x snap-mandatory p-0 m-0 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            onTouchStart={() => setPaused(true)}
          >
            {videos.map((v) => (
              <li key={v.ID} className="snap-start shrink-0 w-[42%] sm:w-[30%] md:w-[23%] lg:w-[18%]">
                <VideoTile video={v} onOpen={setOpen} />
              </li>
            ))}
          </ul>
          {videos.length > 4 && (
            <>
              <button type="button" aria-label="Previous videos" onClick={() => step(-1)}
                className="hidden md:flex absolute -left-5 top-1/2 -translate-y-1/2 h-10 w-10 items-center justify-center rounded-full bg-white shadow-md text-xl">‹</button>
              <button type="button" aria-label="Next videos" onClick={() => step(1)}
                className="hidden md:flex absolute -right-5 top-1/2 -translate-y-1/2 h-10 w-10 items-center justify-center rounded-full bg-white shadow-md text-xl">›</button>
            </>
          )}
        </div>
      </div>
      <VideoLightbox video={open} onClose={() => setOpen(null)} />
    </section>
  );
}

export default VideoStrip;
