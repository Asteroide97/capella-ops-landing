"use client";

import { useEffect, useRef, useState } from "react";

const steps = [
  ["Compra recibida", "Llegan 50 unidades. El almacén parte de 100 en existencia.", 100],
  ["Entrada al almacén", "Se registran las 50 unidades recibidas. El saldo sube a 150.", 150],
  ["Venta en mostrador", "El cliente pide 5 unidades. El cajero prepara el ticket.", 150],
  ["Salida por venta", "Al cobrar el ticket se descuentan 5 unidades. Quedan 145.", 145],
  ["Consulta del kardex", "El kardex muestra la entrada de 50 y la salida de 5.", 145],
  ["Cierre del turno", "El almacén cierra con 45 unidades más que al inicio.", 145]
] as const;

function Balance({ value }: { value: number }) {
  const label = useRef<HTMLSpanElement>(null);
  const current = useRef(value);
  useEffect(() => {
    const el = label.current;
    if (!el || current.current === value) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const start = performance.now();
    const from = current.current;
    let frame = 0;
    function tick(now: number) {
      const t = motion.matches ? 1 : Math.min(1, Math.max(0, (now - start) / 420));
      current.current = Math.round(value + (from - value) * (1 - t) ** 3);
      if (el && el.textContent !== String(current.current)) el.textContent = String(current.current);
      if (t < 1 && current.current !== value) frame = requestAnimationFrame(tick);
    }
    tick(start);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <strong className="text-5xl tabular-nums tracking-tight sm:text-6xl">
    <span aria-hidden="true" ref={label}>{value}</span><span className="sr-only">{value}</span>
  </strong>;
}

export function ProductMockup() {
  const [index, setIndex] = useState(0);
  const lightFrame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(lightFrame.current), []);
  const [backward, setBackward] = useState(false);
  const [playing, setPlaying] = useState(false);
  const last = index === steps.length - 1;
  const [title, detail, balance] = steps[index];
  useEffect(() => {
    if (!playing || last) return;
    const timer = window.setTimeout(() => {
      setBackward(false);
      setIndex(index + 1);
      if (index + 2 === steps.length) setPlaying(false);
    }, 4200);
    return () => window.clearTimeout(timer);
  }, [index, playing, last]);

  function select(i: number) {
    setPlaying(false);
    setBackward(i < index);
    setIndex(i);
  }

  return (
    <section aria-label="Demostración de inventario" className="stock-demo">
      <div className="stock-head" onPointerMove={event => {
        if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const el = event.currentTarget;
        const { clientX, clientY } = event;
        cancelAnimationFrame(lightFrame.current);
        lightFrame.current = requestAnimationFrame(() => {
          const rect = el.getBoundingClientRect();
          el.style.setProperty("--light-x", clientX - rect.left + "px");
          el.style.setProperty("--light-y", clientY - rect.top + "px");
        });
      }}>
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <strong>Almacén central</strong>
          <span className="text-green-100">Datos de ejemplo</span>
        </div>
        <div className="mt-6 text-sm text-green-100">Existencias · Filtro de aceite</div>
        <div className="flex items-baseline gap-2">
          <Balance value={balance} />
          <span>unidades</span>
        </div>
        <div className="stock-scale" aria-hidden="true">
          <div style={{transform: "scaleX(" + balance / 160 + ")"}} />
        </div>
        <div className="flex justify-between text-xs text-green-100"><span>0</span><span>Capacidad de ejemplo · 160</span></div>
      </div>
      <div className="stock-body">
        <dl className="grid grid-cols-3 divide-x border-b border-green-900/10 pb-4">
          {([["Inicial", "100"], ["Entradas", index >= 1 ? "+50" : "0"], ["Salidas", index >= 3 ? "−5" : "0"]] as const).map(([name, value]) =>
            <div key={name} className="text-center"><dt className="text-sm text-slate-600">{name}</dt>
              <dd className="text-2xl font-semibold tabular-nums">{value}</dd></div>)}
        </dl>
        <div aria-live="polite" aria-atomic="true" className="mt-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xl">{title}</h2>
            <span className="shrink-0 text-sm text-green-800">{index+1} / {steps.length}</span>
          </div>
          <p key={index} data-back={backward} className="step-slide mt-1 min-h-[4.5rem] text-base leading-6 sm:min-h-12">{detail}</p>
        </div>
        <div className="flex gap-1" role="group" aria-label="Elegir paso">
          {steps.map(([name], i) => <button type="button" key={name} className="stock-step"
            aria-label={name} aria-current={index === i ? "step" : undefined} onClick={() => select(i)}>
            <span className={i <= index ? "bg-green-700" : "bg-green-100"} />
          </button>)}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button type="button" className="button-secondary" onClick={() => select(0)}>Reiniciar</button>
          <button type="button" className="button-primary" onClick={() => {
            if (last) select(0);
            setPlaying(!playing);
          }}>{playing ? "Pausar" : last ? "Repetir" : "Reproducir"}</button>
          <button type="button" className="button-ghost" disabled={last} onClick={() => select(index+1)}>Siguiente →</button>
        </div>
      </div>
    </section>
  );
}
