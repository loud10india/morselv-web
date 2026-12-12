import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { trackPageView } from "../utils/tracking";

/** Sends a pixel page view on every in-app navigation (see utils/tracking.js). */
export default function RouteTracker() {
  const { pathname } = useLocation();
  useEffect(() => {
    trackPageView(pathname);
  }, [pathname]);
  return null;
}
