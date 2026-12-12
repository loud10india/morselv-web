import React, { useEffect, useState } from "react";
import Seo from "../utils/Seo";
import Breadcrumbs from "../utils/Breadcrumbs";
import videosApi from "../../api/videos";
import { staticPageMeta, videosPageSchema } from "../../seo/siteConfig";
import VideoTile from "./VideoTile";
import VideoLightbox from "./VideoLightbox";

/** /videos — every live video, newest choices first as ordered in the dashboard. */
function VideosPage() {
  const [videos, setVideos] = useState(null);
  const [open, setOpen] = useState(null);
  const meta = staticPageMeta("/videos");

  useEffect(() => {
    let active = true;
    videosApi
      .list()
      .then((res) => active && setVideos(Array.isArray(res?.data) ? res.data : []))
      .catch(() => active && setVideos([]));
    return () => {
      active = false;
    };
  }, []);

  // An empty page is not worth indexing; while loading, keep what the page arrived with.
  const noindex = videos === null ? null : videos.length === 0;
  return (
    <div className="bg-[#FBFBFB] min-h-screen pt-[110px] pb-16">
      <Seo {...meta} noindex={noindex} schema={videos?.length ? videosPageSchema(videos) : meta.schema} />
      <div className="w-[90%] max-w-[1300px] mx-auto">
        {meta.crumbs && <Breadcrumbs items={meta.crumbs} />}
        <h1 className="mt-4 mb-2 font-montserrat text-2xl md:text-4xl font-bold tracking-wider text-black">{meta.h1}</h1>
        <p className="mb-8 font-montserrat text-sm md:text-base text-[#4D4D4D]">{meta.description}</p>
        {videos === null ? (
          <div aria-busy="true" className="min-h-[40vh]" />
        ) : videos.length === 0 ? (
          <p className="font-montserrat text-[#4D4D4D]">No videos yet — check back soon.</p>
        ) : (
          <ul className="grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 md:gap-5">
            {videos.map((v) => (
              <li key={v.ID}>
                <VideoTile video={v} onOpen={setOpen} />
              </li>
            ))}
          </ul>
        )}
      </div>
      <VideoLightbox video={open} onClose={() => setOpen(null)} />
    </div>
  );
}

export default VideosPage;
