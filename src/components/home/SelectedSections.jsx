import React, { useEffect, useState } from "react";
import featuredApi from "../../api/featured";
import { dealPath, providerPath } from "../../seo/siteConfig";
import ShowcaseSection from "./ShowcaseSection";

const where = (r) => [r.area, r.city].filter(Boolean).join(", ");

// The order and choice of items are set by admins (Homepage Sections in the
// dashboard). A section with no live items does not render at all, and an
// API without these endpoints simply leaves them out.
function useSection(section) {
  const [rows, setRows] = useState([]);
  useEffect(() => {
    let active = true;
    featuredApi
      .getSection(section)
      .then((res) => active && setRows(Array.isArray(res?.data) ? res.data : []))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [section]);
  return rows;
}

export function SelectedDeals() {
  const rows = useSection("deals");
  const items = rows
    .filter((r) => r.imageURL && r.dealName)
    .map((r) => ({
      key: `deal-${r.ID}`,
      src: r.imageURL,
      title: r.dealName,
      meta: [r.providerName, r.city].filter(Boolean).join(" · "),
      to: dealPath(r.dealName, r.ID),
    }));
  return <ShowcaseSection id="selected-deals" heading="SELECTED DEALS" items={items} viewAll={{ to: "/deals", label: "View all deals" }} />;
}

export function SelectedServices() {
  const rows = useSection("providers");
  const items = rows
    .filter((r) => r.imageURL && r.providerName)
    .map((r) => ({
      key: `provider-${r.ID}`,
      src: r.imageURL,
      title: r.providerName,
      meta: [r.subCatName, where(r)].filter(Boolean).join(" · "),
      to: providerPath(r.providerName, r.ID),
    }));
  return <ShowcaseSection id="selected-services" heading="SELECTED SERVICES" items={items} viewAll={{ to: "/service", label: "View all services" }} />;
}
