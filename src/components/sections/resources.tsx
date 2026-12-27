"use client";

import Link from "next/link";
import { useState } from "react";

const templates = [
  ["inventario", "Inventario en Excel", "Anota existencias iniciales, entradas y salidas por artículo. Suma las entradas al saldo inicial y resta las salidas."],
  ["kardex", "Kardex de movimientos", "Usa una fila por movimiento. El saldo anterior más lo recibido menos lo vendido debe coincidir con la nueva existencia."],
  ["orden", "Orden de compra", "Agrupa los artículos por folio. Multiplica la cantidad por el precio unitario y compara lo solicitado con lo recibido."],
  ["corte", "Corte de caja", "Suma al fondo las ventas en efectivo. Resta retiros y devoluciones en efectivo antes de comparar con el conteo."],
  ["conteo", "Conteo físico", "Cuenta sin mirar la existencia teórica. Resta el saldo del sistema al conteo y vuelve a revisar las diferencias."]
];
const options = [
  {name:"Margen de ganancia", fields:["Costo por pieza (MXN)", "Precio de venta (MXN)"], initial:[80,100],
    formula:"Resta el costo al precio y divide la ganancia entre el precio de venta. Usa ambos importes sin impuestos.",
    calc:(a:number,b:number)=> (100*(b-a)/b).toLocaleString("es-MX",{maximumFractionDigits:2})+" %"},
  {name:"Precio de venta", fields:["Costo por pieza (MXN)", "Margen deseado (%)"], initial:[80,20],
    formula:"Divide el costo entre uno menos el margen expresado como fracción. El resultado no incluye impuestos.",
    calc:(a:number,b:number)=> (a/(1-b/100)).toLocaleString("es-MX",{style:"currency",currency:"MXN"})+" MXN"},
  {name:"Stock de seguridad", fields:["Piezas vendidas por día", "Días extra de cobertura"], initial:[6,3],
    formula:"Multiplica el consumo diario por los días adicionales que quieres cubrir. Redondea hacia arriba para pedir piezas completas.",
    calc:(a:number,b:number)=> Math.ceil(a*b).toLocaleString("es-MX")+" piezas"}
];

function Calculator({index}:{index:number}) {
  const {fields,initial,formula,calc}=options[index];
  const [values,setValues]=useState(initial.map(String));
  const [a,b]=values.map(Number);
  const valid=values.every(v=>v!=="" && Number(v)>=0 && Number(v)<=999999) &&
    (index!==0 || b>0) && (index!==1 || b<100);
  return <div data-calculator data-valid={valid} className="space-y-5">
    <p className="max-w-2xl text-base leading-7">{formula}</p>
    <div className="grid gap-4 sm:grid-cols-2">{fields.map((field,i)=>
      <label key={field} className="text-sm font-semibold">{field}
        <input className="mt-2 block w-full rounded-xl border border-green-900/20 bg-white p-3 text-lg" type="number" min="0" step="any" max={i===1&&index===1?100:999999}
          inputMode="decimal" value={values[i]} onChange={e=>setValues(values.map((v,j)=>i===j?e.target.value:v))}/>
      </label>)}</div>
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-green-900/15 pt-5">
      <output className="break-words text-xl font-semibold text-green-900 sm:text-2xl" aria-live="polite">{valid?calc(a,b):
        index===1&&b>=100?"El margen debe ser menor al 100 %.":index===0&&b===0?"El precio debe ser mayor que cero.":"Completa ambos valores entre 0 y 999,999."}</output>
      <button className="button-secondary" onClick={()=>setValues(initial.map(String))}>Restaurar ejemplo</button>
    </div>
  </div>;
}

export function Resources(){
  const [index,setIndex]=useState(0);
  return <>
    <section id="calculadoras" className="surface-panel scroll-mt-28 space-y-5 p-5 sm:p-8">
      <h2 className="text-2xl">Calculadoras para tu negocio</h2>
      <div className="grid gap-2 sm:flex sm:flex-wrap">{options.map(({name},i)=>
        <button key={name} aria-pressed={index===i} className={index===i?"button-primary":"button-secondary"} onClick={()=>setIndex(i)}>{name}</button>)}</div>
      <div key={index} className="step-slide"><Calculator index={index}/></div>
    </section>
    <section id="plantillas" className="scroll-mt-28 space-y-4">
      <h2 className="text-3xl">Plantillas gratuitas para Excel</h2>
      <Link className="block font-semibold text-green-900 underline" href="/inventario-en-excel">Practicar entradas y salidas en Excel →</Link>
      <a download className="inline-block font-semibold text-green-900 underline" href="/recursos/cotizacion.xlsx">Descargar cotización en Excel ↓</a>
      <p>Elige Excel para usar fórmulas o CSV para editar los datos a mano. Sustituye los ejemplos antes de empezar. Los importes están en pesos mexicanos.</p>
      {templates.map(([slug,title,body])=><div key={slug} className="flex flex-wrap items-center gap-4 border-t border-green-900/15 pt-5">
        <div className="min-w-0 flex-auto sm:flex-1"><h3 className="text-xl">{title}</h3><p className="mt-1 text-base leading-7">{body}</p></div>
        <a className="button-primary" href={"/recursos/"+slug+".xlsx"} download aria-label={"Descargar "+title+" en Excel"}>Excel ↓</a>
        <a className="button-secondary" href={"/recursos/"+slug+".csv"} download aria-label={"Descargar "+title+" en CSV"}>Descargar CSV ↓</a>
      </div>)}
    </section>
  </>;
}
