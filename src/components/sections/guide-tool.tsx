"use client";

import { useState } from "react";
import { calculate, tools } from "@/lib/guide-tools";
import type { GuideSlug } from "@/lib/public-pages";

const tasks = [
  "Revisar los tickets de cada turno y anotar diferencias.",
  "Comparar el efectivo contado con las ventas en efectivo y el fondo inicial.",
  "Contar los artículos de mayor rotación y revisar su kardex.",
  "Identificar pedidos por recibir antes de reponer mercancía.",
  "Entregar al siguiente turno la lista de pendientes."
];

function downloadList(event: React.MouseEvent<HTMLAnchorElement>, text: string) {
  // Use a local file URL in browsers that restrict data URL downloads.
  const link = event.currentTarget;
  if (!URL.createObjectURL) return;
  const previous = link.href;
  const url = URL.createObjectURL(new Blob(["\uFEFF", text], { type: "text/plain;charset=utf-8" }));
  link.href = url;
  window.setTimeout(() => {
    if (link.href === url) link.href = previous;
    URL.revokeObjectURL(url);
  }, 10000);
}

function Checklist() {
  const [checked, setChecked] = useState<boolean[]>(() => tasks.map(() => false));
  const count = checked.filter(Boolean).length;
  const text = ["Capella Ops · Cierre de tienda", "", ...tasks.map((task, i) => (checked[i] ? "[x] " : "[ ] ") + task)].join("\r\n");
  return (
    <>
      <h2 className="text-3xl">Lista de cierre de tienda</h2>
      <p>Marca las tareas a medida que las completes. Descarga la lista antes de salir para conservar el avance.</p>
      <div className="divide-y divide-green-900/10">
        {tasks.map((task, i) => (
          <label key={task} className="flex min-h-12 cursor-pointer items-center gap-4 py-3">
            <input type="checkbox" className="size-5 shrink-0 accent-green-800" checked={checked[i]}
              onChange={() => setChecked(current => current.map((v, j) => j === i ? !v : v))} />
            <span className={checked[i] ? "text-slate-600 line-through" : ""}>{task}</span>
          </label>
        ))}
      </div>
      <progress className="w-full accent-green-700" aria-label="Avance del cierre" max={tasks.length} value={count} />
      <p role="status">{count} de {tasks.length} tareas completadas</p>
      <div className="flex flex-wrap gap-3">
        <a onClick={event => downloadList(event, text)} download="cierre-de-tienda.txt" href={"data:text/plain;charset=utf-8," + encodeURIComponent(text)} className="button-primary">Descargar lista</a>
        <button type="button" className="button-secondary" onClick={() => setChecked(tasks.map(() => false))}>Reiniciar lista</button>
      </div>
      <details>
        <summary className="cursor-pointer py-2 font-semibold text-green-900">Ver lista para copiar</summary>
        <textarea aria-label="Resumen del cierre" className="mt-2 w-full rounded-xl border p-3 text-base" rows={8} readOnly value={text} onFocus={event => event.currentTarget.select()} />
      </details>
    </>
  );
}

const examples: Record<keyof typeof tools, string> = {
  "software-de-inventario": "Si consumes 6 filtros diarios y el proveedor tarda 4 días, necesitas 24 filtros para cubrir la espera. Una reserva de 8 eleva el punto de reorden a 32.",
  "punto-de-venta": "Tres piezas de 4.50 USD cuestan 13.50 USD. Si recibes 20 USD, devuelve 6.50 USD.",
  "control-de-almacenes": "Si en tienda faltan dos piezas y en bodega sobran dos, revisa los traslados antes de hacer un ajuste. El total de ambas ubicaciones puede coincidir.",
  "sistema-de-inventario-y-ventas": "Abres con 15 piezas, recibes 6 y vendes 4. Al cierre deben quedar 17 si no hubo otras salidas.",
  "kardex-de-inventario": "De 40 piezas iniciales pasas a 52 al recibir 12. Después de vender 7 y retirar 2 dañadas, el kardex debe mostrar 43.",
  "software-para-ferreterias": "Recibes tres cajas de 50 tornillos y vendes 18 sueltos. Conservas dos cajas completas y 32 tornillos en la caja abierta.",
  "gestion-de-compras": "Si pediste 25 piezas y llegaron 22, quedan 3 pendientes. A 7.50 USD cada una, equivalen a 22.50 USD.",
  "crm-para-pymes": "Una propuesta de 900 USD con 80 % de probabilidad tiene un valor ponderado de 720 USD. La de 1,200 USD al 50 % representa 600 USD.",
  "gestion-de-proyectos": "Dos días de preparación, tres de instalación y uno de revisión suman seis días. Un plazo de siete deja un día de margen."
};

function Calculator({ slug }: { slug: keyof typeof tools }) {
  const tool = tools[slug];
  const defaults = () => tool.fields.map(([, n]) => String(n));
  const [values, setValues] = useState(defaults);
  const result = calculate(tool, values);

  return (
    <>
      <h2 className="text-balance text-3xl">{tool.title}</h2>
      <p>{tool.instruction}</p>
      <details className="rounded-xl bg-green-50 px-4">
        <summary className="cursor-pointer py-3 font-semibold text-green-800">Cómo interpretar el ejemplo inicial</summary>
        <p className="pb-4">{examples[slug]}</p>
      </details>
      <div className="grid gap-5 sm:grid-cols-2">
        {tool.fields.map(([label, , min=0, max=999999, step=1], i) => (
          <label key={label} className="flex min-w-0 flex-col justify-end gap-2 text-sm font-semibold">
            {label}
            <input type="number" inputMode={min < 0 ? undefined : step === 1 ? "numeric" : "decimal"}
              required min={min} max={max} step={step} value={values[i]}
              className="min-h-12 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-4 text-base tabular-nums invalid:border-red-700 focus:outline-green-800"
              onChange={event => {
                const next = event.currentTarget.value;
                setValues(current => current.map((v, j) => j === i ? next : v));
              }} />
            <span className="text-xs font-normal text-slate-600">{step === 1 ? "Enteros" : "Hasta dos decimales"} de {min} a {max}</span>
          </label>
        ))}
      </div>
      <div data-valid={Boolean(result)} role="status" aria-atomic="true">
        {result ? (
          <div className="rounded-2xl bg-pine p-5 text-white sm:p-7">
            <div className="text-sm text-green-100">{result.label}</div>
            <strong key={result.value} className="update mt-1 block break-words text-2xl tabular-nums sm:text-3xl">{result.value}</strong>
            {result.bars && (
              <div aria-hidden className="mt-5 flex h-3 gap-1 overflow-hidden rounded-full">
                {result.bars.map((days, i) => (
                  <span key={i} style={{ flex: days }} className={["bg-green-200","bg-green-400","bg-white"][i]} />
                ))}
              </div>
            )}
            <dl className="mt-4 divide-y divide-white/20 text-sm">
              {result.rows?.map(([name, value]) => (
                <div key={name} className="flex flex-wrap justify-between gap-2 py-2">
                  <dt>{name}</dt><dd className="font-semibold tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-sm text-green-50">{result.note}</p>
          </div>
        ) : <p className="text-red-800">{slug === "punto-de-venta" && Number(values[3]) > Number(values[0]) ? "No puedes devolver más piezas de las que vendiste." : "Completa los campos marcados y respeta el intervalo indicado para ver el resultado."}</p>}
      </div>
      <button type="button" className="button-secondary" onClick={() => setValues(defaults())}>Restablecer ejemplo</button>
    </>
  );
}

export function GuideTool({ slug }: { slug: GuideSlug }) {
  return (
    <section id="herramienta" className="guide-exercise control-card scroll-mt-24 space-y-5 p-5 sm:p-8">
      <span className="eyebrow">Ejercicio práctico</span>
      {slug === "software-para-tiendas" ? <Checklist /> : <Calculator key={slug} slug={slug} />}
      <p className="text-sm text-slate-600">Esta herramienta de la guía funciona en tu navegador. Los valores que introduces se quedan en esta página.</p>
    </section>
  );
}
