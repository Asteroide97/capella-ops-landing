"use client";

import { useState } from "react";
import { origin } from "@/lib/seo";

export function PartnerLink(){
  const [source,setSource]=useState("whatsapp");
  const [notice,setNotice]=useState("");
  const medium = source==="newsletter"?"email":source==="whatsapp"?"referral":"social";
  const url = origin+"/ayuda?utm_source="+source+"&utm_medium="+medium+"&utm_campaign=recursos_distribuidores#plantillas";
  return <div className="mt-6 max-w-3xl space-y-3">
    <label className="block text-sm font-semibold">Enlace para compartir por
      <select className="ml-2 rounded-xl border border-green-900/20 bg-white p-3 text-base"
        value={source} onChange={e=>{setSource(e.target.value);setNotice("")}}>
        <option value="whatsapp">WhatsApp</option><option value="linkedin">LinkedIn</option>
        <option value="newsletter">Boletín</option><option value="facebook">Facebook</option>
      </select>
    </label>
    <div className="flex flex-wrap items-center gap-3">
      <input className="w-full min-w-0 rounded-xl border border-green-900/20 bg-white p-3 sm:flex-1" aria-label="Enlace a las plantillas" readOnly
        onFocus={e=>e.target.select()} value={url}/>
      <button className="button-secondary" onClick={async()=>{
        try {await navigator.clipboard.writeText(url);setNotice("Enlace copiado.");}
        catch {setNotice("Selecciona el enlace y cópialo desde el campo de texto.");}
      }}>Copiar enlace</button>
    </div>
    <p role="status" className="text-sm">{notice}</p>
  </div>;
}
