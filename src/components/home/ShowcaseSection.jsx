import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { cloudinaryUrl, IMAGE_WIDTH } from "../../seo/siteConfig";
import { onImageError } from "../../utils/imageFallback";

const SLIDE_MS = 2500;

// 4 per row on desktop, 3 on tablet, 2 on mobile — the same as Moments at Morselv.
const visibleForWidth = (width) => {
  if (width >= 1024) return 4;
  if (width >= 640) return 3;
  return 2;
};

/**
 * A home page section in the "Moments at Morselv" layout: heading with a rule,
 * then a row of image tiles that advances on its own when there are more
 * items than fit. Each tile is a real link with a caption.
 *
 * items: [{ key, src, title, meta, to }]
 */
function ShowcaseSection({ id, heading, items, viewAll }) {
  const [perView, setPerView] = useState(() =>
    typeof window === "undefined" ? 4 : visibleForWidth(window.innerWidth)
  );
  const [index, setIndex] = useState(0);
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const onResize = () => setPerView(visibleForWidth(window.innerWidth));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const total = items.length;
  // Only scroll when there is more than one screenful.
  const scrolls = total > perView;
  const slides = useMemo(
    () => (scrolls ? [...items, ...items.slice(0, perView)] : items),
    [items, perView, scrolls]
  );

  const reduceMotion =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (!scrolls || paused || reduceMotion) return undefined;
    const timer = setInterval(() => setIndex((i) => i + 1), SLIDE_MS);
    return () => clearInterval(timer);
  }, [scrolls, paused, reduceMotion]);

  // Once the cloned tail is on screen, snap back to the real first slide.
  useEffect(() => {
    if (!scrolls || index !== total) return undefined;
    const t = setTimeout(() => {
      setAnimate(false);
      setIndex(0);
    }, 620);
    return () => clearTimeout(t);
  }, [index, total, scrolls]);

  useEffect(() => {
    if (animate) return undefined;
    const t = requestAnimationFrame(() => setAnimate(true));
    return () => cancelAnimationFrame(t);
  }, [animate]);

  useEffect(() => {
    setIndex((i) => (i > total ? 0 : i));
  }, [perView, total]);

  if (!total) return null;

  return (
    <section aria-labelledby={`${id}-heading`} className="bg-[#FBFBFB] py-10 md:py-16" data-section={id}>
      <div className="w-[90%] max-w-[1300px] mx-auto">
        <div className="flex items-center w-full mb-8 md:mb-12">
          <h2
            id={`${id}-heading`}
            className="sm:text-xl md:text-2xl lg:text-4xl font-bold text-black tracking-wider whitespace-nowrap"
          >
            {heading}
          </h2>
          <div className="flex-1 mx-4 h-[2px] bg-black" />
          {viewAll && (
            <Link
              to={viewAll.to}
              className="whitespace-nowrap font-montserrat text-sm md:text-base font-semibold text-black hover:underline"
            >
              {viewAll.label}
            </Link>
          )}
        </div>

        <div
          className="overflow-hidden"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <ul
            className="flex list-none p-0 m-0"
            style={{
              transform: `translateX(-${index * (100 / perView)}%)`,
              transition: animate ? "transform 600ms ease-in-out" : "none",
            }}
          >
            {slides.map((item, i) => {
              const clone = i >= total;
              return (
                <li
                  key={`${item.key}-${i}`}
                  className="shrink-0 px-2 md:px-3"
                  style={{ width: `${100 / perView}%` }}
                  aria-hidden={clone ? "true" : undefined}
                >
                  <Link
                    to={item.to}
                    tabIndex={clone ? -1 : undefined}
                    className="group block overflow-hidden rounded-2xl bg-white shadow-[0_3px_15px_rgba(0,0,0,0.10)] transition hover:shadow-[0_6px_22px_rgba(0,0,0,0.16)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DE9636]"
                  >
                    <div className="overflow-hidden">
                      <img
                        src={cloudinaryUrl(item.src, IMAGE_WIDTH.card)}
                        data-original={item.src}
                        onError={onImageError}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        width="540"
                        height="360"
                        className="w-full h-[150px] sm:h-[190px] lg:h-[230px] object-cover transition duration-300 group-hover:scale-[1.04]"
                      />
                    </div>
                    <div className="px-3 py-3 md:px-4">
                      <p className="font-montserrat font-semibold text-[13px] md:text-[15px] text-[#2D2D2D] leading-snug line-clamp-2">
                        {item.title}
                      </p>
                      {item.meta && (
                        <p className="font-montserrat text-[11px] md:text-[13px] text-[#6B6B6B] mt-1 truncate">
                          {item.meta}
                        </p>
                      )}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default ShowcaseSection;
