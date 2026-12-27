"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
const samples = [["100","50","30"],["25","10","32"],["15","0","17"]];
const products = ["Tornillos","Cemento","Pintura"];
const original = samples.map((_,i) => i);
const complete = (row:string[]) => row.every(x => /^\d{1,6}$/.test(x));
const stock = ([start, incoming, sold]:string[]) => +start + +incoming - +sold;

export function StockPractice(){
  const [rows,set] = useState(samples);
  const [order, setOrder] = useState(original);
  const [undo, setUndo] = useState<{order:number[], rows:string[][], action:string} | null>(null);
  const [message, announce] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const positions = useRef<number[]>([]);
  const drag = useRef<{id:number, start:number, target:number} | null>(null);

  function change(next:number[], data:string[][], action:string) {
    if (action && data === rows && order.every((id,k) => id === next[k])) return;
    const items = list.current?.querySelectorAll("fieldset");
    if (!items) return;
    items.forEach((item,i) => { positions.current[order[i]] = item.getBoundingClientRect().top; });
    setUndo(action ? {order, rows, action} : null);
    setOrder(next);
    set(data);
    announce((action || "Cambio deshecho") + ". Orden actual: " + next.map(i => products[i]).join(", "));
  }

  useLayoutEffect(() => {
    const items = Array.from(list.current?.querySelectorAll("fieldset") ?? []);
    items.forEach(item => item.getAnimations().forEach(animation => animation.cancel()));
    const before = positions.current;
    positions.current = [];
    if (!before.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const shifts = items.map((item,i) => before[order[i]] - item.getBoundingClientRect().top);
    items.forEach((item,i) => {
      if (shifts[i]) item.animate([{ transform: "translateY(" + shifts[i] + "px)" }, { transform: "none" }],
        { duration: 280, easing: "cubic-bezier(.2,.8,.2,1)" });
    });
  }, [order, rows]);

  function move(id:number, index:number) {
    if (index < 0 || index >= order.length || order[index] === id) return;
    const next = order.filter(item => item !== id);
    next.splice(index, 0, id);
    change(next, rows, "Producto movido");
  }

  function finish(cancel = false) {
    const active = drag.current;
    if (!active) return;
    drag.current = null;
    list.current?.querySelectorAll("fieldset").forEach(item => {
      item.style.removeProperty("transform");
      delete item.dataset.dragging;
      delete item.dataset.target;
    });
    if (!cancel) move(active.id, active.target);
  }

  return <section id="simulador" className="surface-panel scroll-mt-28 space-y-5 p-5 sm:p-8">
    <h2 className="text-2xl">Prueba tu inventario</h2>
    <p>Modifica las piezas de cada producto. Los cambios son locales y no modifican la plantilla descargable.</p>
    <div className="flex flex-wrap items-center gap-3">
      <button className="button-secondary" disabled={!rows.every(complete)}
        onClick={() => change([...order].sort((a,b) => stock(rows[a])-stock(rows[b])),rows,"Orden por saldo")}>Menor saldo primero</button>
      {undo && undo.action !== "Ejemplo restablecido" && <button className="button-ghost update" onClick={() => change(undo.order,undo.rows,"")}>Deshacer</button>}
    </div>
    <p className="text-sm">Arrastra el control de cada producto o usa las flechas del teclado para moverlo.</p>
    <span className="sr-only" role="status">{message}</span>
    <div className="relative space-y-4" ref={list}>
    {order.map((i,index)=>{
      const row=rows[i];
      const ok=complete(row);
      const balance=stock(row);
      return <fieldset key={i} className="min-w-0 border-t border-green-900/20 pt-3">
        <legend className="w-full text-base font-semibold sm:text-lg">
          <button type="button" className="mr-2 inline-flex h-11 w-11 touch-none cursor-grab items-center justify-center rounded-xl border bg-white align-middle text-green-900 active:cursor-grabbing"
            aria-label={"Mover " + products[i]} aria-keyshortcuts="ArrowUp ArrowDown"
            onKeyDown={e => {
              if (e.key === "Escape") finish(true);
              if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
              e.preventDefault();
              move(i,index + (e.key === "ArrowUp" ? -1 : 1));
            }}
            onPointerDown={e => {
              if (!e.isPrimary || e.button !== 0 || drag.current) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = {id:i,start:e.clientY,target:index};
            }}
            onPointerMove={e => {
              const active = drag.current;
              if (!active || active.id !== i || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
              const items = Array.from(list.current!.querySelectorAll("fieldset"));
              const offsets = items.map(item => item.offsetTop - items[index].offsetTop);
              const dy = Math.max(offsets[0], Math.min(e.clientY-active.start, offsets[items.length-1]));
              active.target = offsets.reduce((best,y,k) =>
                Math.abs(dy-y) < Math.abs(dy-offsets[best]) ? k : best, index);
              items.forEach((item,k) => {item.dataset.target = String(k === active.target && k !== index);});
              items[index].dataset.dragging = "true";
              items[index].style.transform = "translateY(" + dy + "px)";
            }}
            onPointerUp={() => finish()} onLostPointerCapture={() => finish(true)} onPointerCancel={() => finish(true)}>
            <svg width="20" height="22" viewBox="0 0 20 22" aria-hidden="true" fill="currentColor">
              {[5,11,17].map(y => <g key={y}><circle cx="7" cy={y} r="1.6"/><circle cx="13" cy={y} r="1.6"/></g>)}
            </svg>
          </button>{products[i]}
        <span className="float-right inline-flex">
          <button className="h-11 w-11 rounded-full text-xl text-green-900 enabled:hover:bg-green-50" disabled={index===0} aria-label={"Subir "+products[i]} onClick={()=>move(i,index-1)} title="Subir">↑</button>
          <button className="h-11 w-11 rounded-full text-xl text-green-900 enabled:hover:bg-green-50" disabled={index===order.length-1} aria-label={"Bajar "+products[i]} onClick={()=>move(i,index+1)} title="Bajar">↓</button>
        </span></legend>
        <div className="grid grid-cols-3 items-end gap-2 sm:grid-cols-4">
          {row.map((x,j)=><label key={j} className="min-w-0 text-sm">{["Inicial","Entradas","Salidas"][j]}
            <input type="text" inputMode="numeric" maxLength={6} pattern="[0-9]{1,6}" required value={x}
              className="mt-1 w-full min-w-0 rounded-xl border p-2 text-base invalid:border-red-700"
              onChange={e=>{setUndo(null);set(rows.map((r,k)=>i===k?r.map((v,l)=>j===l?e.target.value:v):r));}}/></label>)}
          <output className={"col-span-3 py-2 font-semibold sm:col-span-1 "+(!ok||balance<0?"text-red-800":"text-green-900")}>
            {ok?"Saldo "+balance:"Usa enteros de 0 a 999999"}</output>
        </div>
        {ok && balance<0 && <p className="mt-2 text-red-800">Faltan {Math.abs(balance)} piezas para cubrir las salidas. Revisa compras omitidas o ventas duplicadas. <Link className="underline" href="/kardex-de-inventario">Reconstruir el saldo</Link></p>}
      </fieldset>;
    })}
    </div>
    <button className="button-secondary" onClick={()=>change(original,samples,"Ejemplo restablecido")}>Restablecer ejemplo</button>
    {undo?.action === "Ejemplo restablecido" && <button className="button-ghost update" onClick={() => change(undo.order,undo.rows,"")}>Deshacer</button>}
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
