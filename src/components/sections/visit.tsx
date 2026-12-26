"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { pages, campaign, allowed } from "@/lib/campaign";
import type { WebClick } from "@/lib/public-pages";
import { portalUrl } from "@/lib/site";

function record(event: "view" | "register_click" | WebClick, path: string) {
  if (window.location.origin !== "https://www.capellaops.com" || !allowed()) return;
  const query = new URLSearchParams({ event, path, campaign: campaign() });
  void fetch("/api/metrics?" + query, {
    method: "POST", credentials: "omit", referrerPolicy: "no-referrer", keepalive: true
  }).catch(() => {});
}

export function Visit() {
  const path = usePathname();
  const previous = useRef("");
  useEffect(() => {
    if (!path || !pages.includes(path)) {
      previous.current = "";
      return;
    }
    if (previous.current !== path) {
      previous.current = path;
      record("view", path);
    }
    function clicked(event: MouseEvent) {
      if (event.defaultPrevented || !event.isTrusted || !(event.target instanceof Element)) return;
      const anchor = event.target.closest("a");
      if (!anchor || anchor.hasAttribute("download")) return;
      if (anchor.protocol === "mailto:") return record("contact_click", path);
      if (anchor.origin === window.location.origin) {
        if (anchor.pathname === "/demo") record("demo_click", path);
        if (anchor.pathname === "/planes") record("plans_click", path);
        return;
      }
      if (anchor.href.split("#")[0] !== portalUrl + "/registro") return;
      const value = campaign();
      anchor.href = portalUrl + "/registro" + (allowed() && value !== "-" ? "#campaign=" + value : "");
      record("register_click", path);
    }
    // Capture before Next.js handles navigation and prevents the native click.
    document.addEventListener("click", clicked, true);
    return () => document.removeEventListener("click", clicked, true);
  }, [path]);
  return null;
}
