"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { pages, campaign, allowed } from "@/lib/campaign";
import type { Engagement, WebClick } from "@/lib/public-pages";
import { registrationFragment, trackAnalytics } from "@/lib/web-analytics";
import { portalUrl } from "@/lib/site";

function record(event: "view" | "register_click" | WebClick, path: string) {
  if (window.location.origin !== "https://www.capellaops.com" || !allowed()) return;
  if (event !== "view") trackAnalytics(event,path);
  const query = new URLSearchParams({ event, path, campaign: campaign() });
  void fetch("/api/metrics?" + query, {
    method: "POST", credentials: "omit", referrerPolicy: "no-referrer", keepalive: true
  }).catch(() => {});
}

export function interaction(event: Engagement) {
  const path = window.location.pathname;
  if (pages.includes(path)) record(event,path);
}

export function Visit() {
  const path = usePathname() ?? "";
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
    const started = new WeakSet<Element>();
    const finished = new WeakSet<Element>();
    function edited(e: Event) {
      if (!e.isTrusted || !(e.target instanceof HTMLElement)) return;
      const area = e.target.closest("#herramienta, #simulador, #calculadoras [data-calculator], [data-project-tool], form");
      if (!area) return;
      const demo = area.tagName === "FORM";
      if (demo && path !== "/demo") return;
      if (!started.has(area)) {
        interaction(demo ? "demo_started" : "tool_started");
        started.add(area);
      }
      if (!demo) requestAnimationFrame(()=>{
        if (!area.isConnected || finished.has(area) || area.matches("[data-valid=false]") || area.querySelector('input:invalid, input[type=checkbox]:not(:checked), [data-valid=false]')) return;
        if (Array.from(area.querySelectorAll("input")).some(input=>!input.value)) return;
        finished.add(area);
        interaction("tool_completed");
      });
    }
    function opened(e: Event) {
      if (e.target instanceof HTMLDetailsElement && e.target.open && e.target.hasAttribute("data-comparison")) interaction("comparison_view");
    }
    document.addEventListener("input",edited,true);
    document.addEventListener("toggle",opened,true);
    function clicked(event: MouseEvent) {
      if (event.defaultPrevented || !event.isTrusted || !(event.target instanceof Element)) return;
      const anchor = event.target.closest("a");
      if (!anchor) return;
      if (anchor.hasAttribute("download")) return record("template_download",path);
      if (["wa.me","api.whatsapp.com","web.whatsapp.com"].includes(anchor.hostname)) return interaction("whatsapp_click");
      if (anchor.protocol === "mailto:") return record("contact_click", path);
      if (anchor.origin === window.location.origin) {
        if (["/producto","/modulos","/software-de-inventario","/punto-de-venta","/crm-para-pymes","/sistema-de-inventario-y-ventas"].includes(anchor.pathname) && path!==anchor.pathname) interaction("product_click");
        if (anchor.pathname === "/demo") record("demo_click", path);
        if (anchor.pathname === "/planes") record("plans_click", path);
        return;
      }
      if (anchor.href.split("#")[0] !== portalUrl + "/registro") return;
      const value = campaign();
      anchor.href = portalUrl + "/registro" + registrationFragment(path, value);
      record("register_click", path);
    }
    // Capture before Next.js handles navigation and prevents the native click.
    document.addEventListener("click", clicked, true);
    return () => {
      document.removeEventListener("click", clicked, true);
      document.removeEventListener("toggle",opened,true);
      document.removeEventListener("input",edited,true);
    };
  }, [path]);
  return null;
}
