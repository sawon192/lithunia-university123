"use client";

import { useEffect } from "react";

/**
 * Expand/Collapse-all controls for a profile's accordion blocks, plus
 * hash handling: following a shared link such as #research-table opens
 * any collapsed accordion that contains the target.
 */
export function ProfileAccordionControls() {
  useEffect(() => {
    const openForHash = () => {
      const id = window.location.hash.slice(1);
      if (!id) return;
      const el = document.getElementById(id);
      if (!el) return;
      if (el instanceof HTMLDetailsElement) el.open = true;
      el.querySelectorAll("details").forEach((d) => {
        d.open = true;
      });
    };
    openForHash();
    window.addEventListener("hashchange", openForHash);
    return () => window.removeEventListener("hashchange", openForHash);
  }, []);

  const setAll = (open: boolean) => {
    document
      .querySelectorAll<HTMLDetailsElement>("details[data-profile-accordion]")
      .forEach((d) => {
        d.open = open;
      });
  };

  return (
    <div className="profile-accordion-controls">
      <button type="button" onClick={() => setAll(true)}>Expand all</button>
      <button type="button" onClick={() => setAll(false)}>Collapse all</button>
    </div>
  );
}
