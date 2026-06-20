"use client";

import { useEffect } from "react";

/**
 * On open, brings the Live section into view so the games happening right now
 * lead the page (past the title + filter tabs). Only mounted when something is
 * actually live, so it never yanks the page around otherwise.
 */
export function ScrollToLive() {
  useEffect(() => {
    const el = document.getElementById("live-now");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);
  return null;
}
