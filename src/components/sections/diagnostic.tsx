"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import catalog from "@/lib/commercial.json";
import { Container } from "@/components/ui/container";
import { interaction } from "./visit";

const questions = [
  ["¿Cómo administras tu negocio?", "Excel", "Libreta", "WhatsApp", "Otro sistema", "Estoy empezando"],
  ["¿Cuántos productos manejas?", "Hasta 50", "51 a 500", "Más de 500"],
  ["¿Cuántas personas actualizan los datos?", "1 o 2", "3", "4", "Más de 4"],
  ["¿Cuántos almacenes tienes?", "1", "2 o 3", "Más de 3"],
  ["¿Con qué frecuencia encuentras diferencias?", "Casi nunca", "Cada mes", "Cada semana", "No lo sé"],
  ["¿Vendes en mostrador?", "Sí", "No"]
];

export function Diagnostic() {
  const [answers, set] = useState<number[]>([]);
  const step = answers.length;
  const panel = useRef<HTMLDivElement>(null);
  const previous = useRef(step);
  useEffect(()=>{
    if (previous.current !== step) panel.current?.focus({preventScroll:true});
    previous.current = step;
  },[step]);
  const [method, size, people, warehouses, diff, pos] = answers;
  const plan = catalog.plans.find(p => p.users >= [2,3,4,5][people] &&
    (p.warehouses === null || p.warehouses >= [1,3,4][warehouses]) && (pos === 1 || p.modules.includes("pos")));
  const resource = method === 0 ? ["inventario-en-excel","Probar la plantilla de Excel"] :
    warehouses > 0 ? ["control-de-almacenes","Comparar ubicaciones"] :
    diff ? ["kardex-de-inventario","Revisar movimientos"] :
    pos === 0 ? ["punto-de-venta","Simular una venta"] : ["software-de-inventario","Calcular la reposición"];
  return <section id="diagnostico" className="scroll-mt-28 py-10">
    <Container><div className="surface-panel grid gap-7 p-6 sm:p-10 lg:grid-cols-[2fr_3fr]">
      <div><span className="eyebrow">Diagnóstico gratuito</span>
        <h2 className="mt-5 text-3xl sm:text-4xl">Encuentra tu punto de partida</h2>
        <p className="mt-4">Seis preguntas, sin registro. Tus respuestas se quedan en este dispositivo.</p>
      </div>
      <div ref={panel} tabIndex={-1} aria-live="polite" className="min-w-0 space-y-4">
        {step < questions.length ? <fieldset key={step} data-back={step < previous.current} className="step-slide min-w-0">
          <legend className="mb-4 text-xl font-semibold"><span className="mb-2 block text-sm text-green-800">Paso {step+1} de 6</span>{questions[step][0]}</legend>
          <div className="grid gap-2 sm:grid-cols-2">{questions[step].slice(1).map((option,i)=>
            <button className="button-secondary" key={option} onClick={()=>{
              if (!step) interaction("diagnostic_started");
              if (step===5) interaction("diagnostic_completed");
              set([...answers,i]);
            }}>{option}</button>)}</div>
        </fieldset> : <>
          <h3 className="text-2xl">{plan ? "Explora el plan " + plan.name : "Confirma la capacidad con un asesor"}</h3>
          <p>{plan ? plan.description + " Es el primer plan que cubre los usuarios, almacenes y tipo de venta que indicaste." : "Tu equipo supera los cuatro usuarios incluidos en los planes publicados."}</p>
          <p>{size === 2 ? "Empieza por los 20 productos de mayor rotación." : "Elige cinco artículos y compara los saldos con el conteo físico."} {diff !== 0 && "Si hay diferencias, revisa los folios antes de ajustar."}</p>
          <div className="flex flex-wrap gap-3">
            <Link className="button-primary" href={"/"+resource[0]}>{resource[1]}</Link>
            <Link className="button-secondary" href={"/demo?tema="+resource[0]+(plan?"&plan="+plan.code+"&periodo=mensual":"")}>Solicitar demo</Link>
          </div></>}
        {step>0 && <button className="py-2 text-green-900 underline" onClick={()=>set(step===6?[]:answers.slice(0,-1))}>{step===6?"Reiniciar diagnóstico":"Volver al paso anterior"}</button>}
      </div>
    </div></Container>
  </section>;
}
