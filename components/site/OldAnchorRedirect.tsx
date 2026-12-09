"use client";

import { useEffect } from "react";
import { services } from "@/config/services";

/**
 * Old links like /services#web still work: the browser cannot send the part
 * after "#" to the server, so we swap it for the new id here and scroll there.
 */
export function OldAnchorRedirect() {
  useEffect(() => {
    const go = () => {
      const old = window.location.hash.slice(1);
      if (!old) return;
      const match = services.find((s) => s.aliases.includes(old));
      if (!match) return;
      history.replaceState(null, "", `#${match.id}`);
      document.getElementById(match.id)?.scrollIntoView({ block: "start" });
    };
    go();
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, []);
  return null;
}
