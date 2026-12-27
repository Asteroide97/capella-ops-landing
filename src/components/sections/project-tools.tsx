"use client";

import { useState } from "react";

const example = [
  { task: "Preparación", hours: "8", progress: "100" },
  { task: "Instalación", hours: "24", progress: "50" },
  { task: "Revisión", hours: "8", progress: "0" }
];

const field = "mt-1 block min-h-11 w-full min-w-0 rounded-xl border border-green-900/30 bg-white px-3 text-base text-slate-900 focus:outline-green-700";
const panel = "surface-panel scroll-mt-28 space-y-5 p-5 sm:p-8";
const reset = "min-h-11 text-sm font-semibold text-green-800 underline underline-offset-4";
const result = "rounded-2xl bg-green-950 p-5 text-white";
const format = new Intl.NumberFormat("es-MX", { maximumFractionDigits: 2 }).format;

function valid(value: string, max: number, min = 1) {
  return value !== "" && Number.isInteger(+value) && +value >= min && +value <= max;
}

export function ProjectTools() {
  const [rows, setRows] = useState(example);
  const [days, setDays] = useState("4");
  const [daily, setDaily] = useState("6");
  const ready = rows.every(row => valid(row.hours, 9999) && valid(row.progress, 100, 0));
  const total = rows.reduce((sum, row) => sum + Number(row.hours), 0);
  // Count hundredths of an hour to avoid rounding the remaining work per stage.
  const done = rows.reduce((sum, row) => sum + Number(row.hours) * Number(row.progress), 0);
  const pending = total * 100 - done;
  const capacityReady = ready && valid(days, 3650, 0) && valid(daily, 9999);
  const margin = (Number(days) * Number(daily) * 100 - pending) / 100;

  return <>
    <section id="avance" data-project-tool="avance" data-valid={ready} className={panel}>
      <h2 className="text-2xl">Calculadora de avance de proyectos</h2>
      <p>¿Cuánto trabajo queda? Ajusta las horas previstas y el porcentaje terminado de cada etapa. Una tarea de 24 horas pesa tres veces más que una de 8.</p>
      {rows.map((row, i) => <div key={row.task} className="grid grid-cols-2 items-center gap-3 sm:grid-cols-3">
        <strong className="col-span-2 sm:col-span-1">{row.task}</strong>
        {(["hours", "progress"] as const).map(key => <label key={key} className="min-w-0 text-sm font-medium">
          {key === "hours" ? "Horas" : "Avance (%)"}<span className="sr-only"> de {row.task}</span>
          <input className={field} type="number" required inputMode="numeric" min={key === "hours" ? 1 : 0} max={key === "hours" ? 9999 : 100}
            value={row[key]} onChange={e => setRows(rows.map((item, index) => index === i ? { ...item, [key]: e.target.value } : item))} />
        </label>)}
      </div>)}
      <div role="status" className={result}>
        {ready ? <>
          <strong className="text-2xl">{pending > 0 && done / total >= 99.995 ? "Más del 99.99" : format(done / total)} % de avance</strong>
          <progress className="my-3 block h-2 w-full accent-green-400" aria-label="Avance ponderado" value={done} max={total * 100} />
          {format(pending / 100)} h pendientes de {format(total)} h previstas
        </> : "Usa números enteros de 1 a 9999 horas y de 0 a 100 % de avance por etapa."}
      </div>
      <button className={reset} onClick={() => setRows(example)}>Restablecer etapas</button>
    </section>
    <section id="entrega" data-project-tool="entrega" data-valid={capacityReady} className={panel}>
      <h2 className="text-2xl">¿Alcanza el tiempo para la entrega?</h2>
      <p>Compara las horas pendientes de la calculadora anterior con la disponibilidad del equipo. Cuenta solo días de trabajo y descuenta reuniones y otros proyectos.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <label>Días de trabajo restantes<input className={field} type="number" inputMode="numeric" required min="0" max="3650" value={days} onChange={e => setDays(e.target.value)} /></label>
        <label>Horas del equipo por día<input className={field} type="number" inputMode="numeric" required min="1" max="9999" value={daily} onChange={e => setDaily(e.target.value)} /></label>
      </div>
      <div role="status" className={result}>
        {!ready ? "Revisa las etapas en la calculadora de avance." : !capacityReady ? "Usa enteros de 0 a 3650 días y de 1 a 9999 horas diarias." : <>
          <strong className="mb-2 block text-2xl">{margin < 0 ? "Déficit de " + format(-margin) + " h" : margin > 0 ? "Margen de " + format(margin) + " h" : "Sin margen adicional"}</strong>
          {format(Number(days) * Number(daily))} h disponibles para {format(pending / 100)} h pendientes.
        </>}
      </div>
      <p className="text-sm">El cálculo supone que puedes repartir el trabajo. Si la instalación depende de un proveedor, confirma primero cuándo llega el material.</p>
      <button className={reset} onClick={() => { setDays("4"); setDaily("6"); }}>Restablecer disponibilidad</button>
    </section>
  </>;
}
