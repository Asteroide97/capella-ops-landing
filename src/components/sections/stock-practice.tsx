"use client";

import { useState } from "react";
import Link from "next/link";
const samples = [["100","50","30"],["25","10","32"],["15","0","17"]];
export function StockPractice(){
  const [rows,set] = useState(samples);
  return <section id="simulador" className="surface-panel scroll-mt-28 space-y-5 p-5 sm:p-8">
    <h2 className="text-2xl">Prueba tu inventario</h2>
    <p>Modifica las piezas de cada producto. Los cambios son locales y no modifican la plantilla descargable.</p>
    {rows.map((row,i)=>{
      const ok=row.every(x=>/^\d{1,6}$/.test(x));
      const [base,entered,sold]=row.map(Number);
      const balance=base+entered-sold;
      return <fieldset key={i} className="min-w-0 border-t border-green-900/20 pt-3">
        <legend className="pr-3 text-lg font-semibold">{["Tornillos","Cemento","Pintura"][i]}</legend>
        <div className="grid grid-cols-3 items-end gap-2 sm:grid-cols-4">
          {row.map((x,j)=><label key={j} className="min-w-0 text-sm">{["Inicial","Entradas","Salidas"][j]}
            <input type="text" inputMode="numeric" maxLength={6} pattern="[0-9]{1,6}" required value={x}
              className="mt-1 w-full min-w-0 rounded-xl border p-2 text-base invalid:border-red-700"
              onChange={e=>set(rows.map((r,k)=>i===k?r.map((v,l)=>j===l?e.target.value:v):r))}/></label>)}
          <output className={"col-span-3 py-2 font-semibold sm:col-span-1 "+(!ok||balance<0?"text-red-800":"text-green-900")}>
            {ok?"Saldo "+balance:"Usa enteros de 0 a 999999"}</output>
        </div>
        {ok && balance<0 && <p className="mt-2 text-red-800">Faltan {Math.abs(balance)} piezas para cubrir las salidas. Revisa compras omitidas o ventas duplicadas. <Link className="underline" href="/kardex-de-inventario">Reconstruir el saldo</Link></p>}
      </fieldset>;
    })}
    <button className="button-secondary" onClick={()=>set(samples)}>Restablecer ejemplo</button>
  </section>;
}

export function Comparison(){
  return <details data-comparison className="surface-panel p-5 sm:p-8">
    <summary className="cursor-pointer text-xl font-semibold">¿Cuándo pasar de Excel a Capella Ops?</summary>
    <p className="my-4">Si dos personas cambian el saldo a la vez o repites cada venta en otra hoja, prueba el mismo pedido en ambos sistemas.</p>
    <table className="w-full table-fixed text-left text-sm sm:text-base">
      <thead><tr><th>Tarea</th><th>Plantilla</th><th>Capella Ops</th></tr></thead>
      <tbody>{[["Existencias","Fórmulas","Kardex y alertas"],["Compras","Registro manual","Órdenes a proveedores"],["Mostrador","Captura al cierre","Tickets y turnos desde Pro"]].map(r=>
        <tr key={r[0]} className="border-t">{r.map(x=><td className="break-words py-3 pr-2" key={x}>{x}</td>)}</tr>)}</tbody>
    </table>
    <Link className="font-semibold text-green-800 underline" href="/demo?tema=inventario-en-excel">Ver una demo con datos de ejemplo</Link>
  </details>;
}
