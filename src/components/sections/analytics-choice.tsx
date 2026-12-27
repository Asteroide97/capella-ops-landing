"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { createPortal } from "react-dom";
import Link from "next/link";
import { choice, disableAnalytics, pageView, preference, publicBrowser, trackAnalytics } from "@/lib/web-analytics";
import { publicRoutes } from "@/lib/public-pages";

export function AnalyticsChoice(){
  const path = usePathname() ?? "";
  const [open,setOpen] = useState(false);
  const [enabled,setEnabled] = useState(false);
  const [error,setError] = useState(false);
  useEffect(()=>{
    if (!publicBrowser()) return;
    setEnabled(true);
    const refresh = () => {
      const saved = choice();
      setOpen(publicRoutes.includes(path) && saved !== "yes" && saved !== "no");
      if (saved === "yes") pageView(path);
      else if (saved === "no") disableAnalytics();
    };
    refresh();
    const storage = (event:StorageEvent) => {
      if (event.key === preference || event.key === null) {
        if (choice() !== "yes") disableAnalytics();
        refresh();
      }
    };
    const lead = () => { if (path === "/demo") trackAnalytics("generate_lead",path); };
    window.addEventListener("storage",storage);
    window.addEventListener("capella:demo",lead);
    return ()=>{
      window.removeEventListener("storage",storage);
      window.removeEventListener("capella:demo",lead);
    };
  },[path]);
  function save(accept:boolean) {
    if (!accept) disableAnalytics();
    try { localStorage.setItem(preference,accept ? "yes":"no"); }
    catch { setError(true); return; }
    if (accept) pageView(path);
    setOpen(false);
  }
  if (!enabled) return null;
  return <>
    <button type="button" className="min-h-11 text-left underline" onClick={()=>setOpen(true)}>Preferencias de analítica</button>
    {open && createPortal(<aside aria-label="Preferencias de analítica"
      className="fixed inset-x-3 bottom-3 z-[65] mx-auto max-h-[70dvh] max-w-3xl overflow-auto rounded-2xl border border-green-900/20 bg-white p-4 text-sm text-slate-800 shadow-xl sm:flex sm:items-center sm:gap-5">
      <div><strong>Analítica opcional</strong>
      <p className="mt-1 text-sm leading-5">¿Aceptas cookies de Google Analytics para medir visitas, descargas, solicitudes de demo y altas de empresas verificadas por correo?</p>
      <p className="mt-1 text-sm leading-5">Puedes cambiar tu elección al pie de página. <Link prefetch={false} onClick={()=>setOpen(false)} className="underline" href="/politica-de-privacidad#uso-de-cookies">Privacidad</Link></p></div>
      {error ? <button className="button-secondary" onClick={()=>setOpen(false)}>Cerrar sin activar</button> :
      <div className="mt-3 flex gap-2 sm:mt-0">
        <button type="button" className="button-secondary" onClick={()=>save(false)}>Rechazar</button>
        <button type="button" className="button-secondary" onClick={()=>save(true)}>Aceptar</button>
      </div>}
    </aside>, document.body)}
  </>;
}
