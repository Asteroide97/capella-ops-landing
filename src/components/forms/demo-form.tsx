"use client";
import { allowed, campaign } from "@/lib/campaign";

import catalog from "@/lib/commercial.json";
import { quotedPrice } from "@/lib/pricing";
import Link from "next/link";
import { FormEvent, useRef, useState } from "react";

type FormState = {
  nombre: string;
  email: string;
  empresa: string;
  telefono: string;
  plan: string;
  periodo: string;
  mensaje: string;
};

const initialState: FormState = {
  nombre: "",
  email: "",
  empresa: "",
  telefono: "",
  plan: "",
  periodo: "",
  mensaje: ""
};

export function DemoForm({ initialPlan, initialPeriod, topic }: { initialPlan: string; initialPeriod: string; topic?: string }) {
  const [form, setForm] = useState<FormState>({ ...initialState, plan: initialPlan, periodo: initialPeriod, mensaje: topic ? "Me gustaría ver un ejemplo sobre " + topic + "." : "" });
  const price = quotedPrice(form.plan, form.periodo);
  const sending = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current || submitted) return;
    sending.current = true;
    setIsSubmitting(true);
    setErrorMessage("");
    setSubmitted(false);

    try {
      const response = await fetch("/api/demo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Campaign": allowed() ? campaign() : "off"
        },
        body: JSON.stringify(form)
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { error?: string; details?: string[] } | null;
        const details = data?.details?.join(" ") ?? "";
        throw new Error(data?.error ? `${data.error}${details ? ` ${details}` : ""}` : "No se pudo enviar la solicitud.");
      }

      setSubmitted(true);
      const plan = catalog.plans.find(item => item.name === form.plan)?.code ?? null;
      const period = ["Mensual", "Anual"].includes(form.periodo) ? form.periodo : null;
      window.dispatchEvent(new CustomEvent("capella:demo", { detail: { plan, period } }));
      setForm({ ...initialState, plan: form.plan, periodo: form.periodo });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "No se pudo enviar la solicitud.");
    } finally {
      sending.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <div id="solicitud" className="scroll-mt-24 surface-panel min-w-0 p-4 sm:p-8">
      <div className="mb-6 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-green-700">Solicitud de demo</p>
        <h2 className="text-3xl">¿Qué necesitas controlar?</h2>
        <p>
          Te contactaremos por correo para coordinar la demostración.
        </p>
      </div>

      <div className="space-y-4">
        {submitted ? (
          <div role="status" className="rounded-[24px] border border-green-700/20 bg-green-50 p-5">
            <p className="text-lg font-semibold text-green-900">Solicitud recibida</p>
            <p className="mt-2 text-sm leading-7 text-green-900/80">
              Enviamos tu solicitud al equipo comercial de Capella Ops. Te contactaremos con el correo que
              compartiste.
            </p>
            {price && <p className="mt-2 font-semibold text-green-900">{form.plan} · {price}.</p>}
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setErrorMessage("");
              }}
              className="mt-5 rounded-full border border-green-700/20 px-4 py-2 text-sm font-semibold text-green-900 transition hover:bg-white"
            >
              Enviar otra solicitud
            </button>
          </div>
        ) : null}

        {errorMessage ? (
          <div role="alert" className="rounded-[24px] border border-red-200 bg-red-50 p-4">
            <p className="text-sm font-semibold text-red-900">No pudimos enviar la solicitud</p>
            <p className="mt-1 text-sm leading-6 text-red-800/80">{errorMessage}</p>
          </div>
        ) : null}
      </div>

      {!submitted && <form className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
        <label className="flex min-w-0 flex-col gap-2">
          <span className="text-sm font-semibold text-slate-700">Nombre</span>
          <input
            maxLength={120}
            value={form.nombre}
            onChange={(event) => setForm({ ...form, nombre: event.target.value })}
            required
            disabled={isSubmitting}
            className="w-full min-w-0 rounded-2xl border border-[color:var(--line)] bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-green-700 disabled:cursor-not-allowed disabled:bg-slate-50"
            placeholder="Tu nombre"
          />
        </label>

        <label className="flex min-w-0 flex-col gap-2">
          <span className="text-sm font-semibold text-slate-700">Correo</span>
          <input
            type="email"
            maxLength={254}
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            required
            disabled={isSubmitting}
            className="w-full min-w-0 rounded-2xl border border-[color:var(--line)] bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-green-700 disabled:cursor-not-allowed disabled:bg-slate-50"
            placeholder="tu@empresa.com"
          />
        </label>

        <label className="flex min-w-0 flex-col gap-2">
          <span className="text-sm font-semibold text-slate-700">Empresa</span>
          <input
            maxLength={160}
            value={form.empresa}
            onChange={(event) => setForm({ ...form, empresa: event.target.value })}
            required
            disabled={isSubmitting}
            className="w-full min-w-0 rounded-2xl border border-[color:var(--line)] bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-green-700 disabled:cursor-not-allowed disabled:bg-slate-50"
            placeholder="Nombre de la empresa"
          />
        </label>

        <label className="flex min-w-0 flex-col gap-2">
          <span className="text-sm font-semibold text-slate-700">Teléfono (opcional)</span>
          <input
            type="tel"
            maxLength={30}
            value={form.telefono}
            onChange={(event) => setForm({ ...form, telefono: event.target.value })}
            disabled={isSubmitting}
            className="w-full min-w-0 rounded-2xl border border-[color:var(--line)] bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-green-700 disabled:cursor-not-allowed disabled:bg-slate-50"
            placeholder="+52 55 1234 5678"
          />
        </label>

        <label className="flex min-w-0 flex-col gap-2">
          <span className="text-sm font-semibold text-slate-700">Plan de interés</span>
          <select
            value={form.plan}
            onChange={(event) => setForm({ ...form, plan: event.target.value })}
            disabled={isSubmitting}
            className="w-full min-w-0 rounded-2xl border border-[color:var(--line)] bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-green-700 disabled:cursor-not-allowed disabled:bg-slate-50"
          >
            <option value="">Aún no lo tengo definido</option>
            {catalog.plans.map(plan => <option key={plan.code} value={plan.name}>{plan.name}</option>)}
          </select>
        </label>
        <label className="flex min-w-0 flex-col gap-2">
          <span className="text-sm font-semibold text-slate-700">Periodo de pago</span>
          <select
            value={form.periodo}
            onChange={event => setForm({ ...form, periodo: event.target.value })}
            disabled={isSubmitting}
            className="w-full min-w-0 rounded-2xl border border-[color:var(--line)] bg-white px-4 py-3 text-sm text-ink"
          >
            <option value="">Por decidir</option>
            <option>Mensual</option>
            <option>Anual</option>
          </select>
        </label>
        {price && (
          <p role="status" className="text-sm font-semibold text-green-800 sm:col-span-2">
            Plan {form.plan} · {price}.
          </p>
        )}

        <label className="flex min-w-0 flex-col gap-2 sm:col-span-2">
          <span className="text-sm font-semibold text-slate-700">¿Qué necesitas ordenar o mejorar?</span>
          <textarea
            value={form.mensaje}
            onChange={(event) => setForm({ ...form, mensaje: event.target.value })}
            rows={5}
            maxLength={1000}
            disabled={isSubmitting}
            className="rounded-3xl border border-[color:var(--line)] bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-green-700 disabled:cursor-not-allowed disabled:bg-slate-50"
            placeholder="Ejemplo: inventario por sucursal, ventas diarias, cotizaciones o proyectos."
          />
          <p className="text-xs text-slate-500">{form.mensaje.length}/1000 caracteres</p>
        </label>

        <div className="flex min-w-0 flex-col flex-wrap items-start justify-between gap-4 rounded-[24px] border border-[color:var(--line)] bg-white/80 px-5 py-4 sm:col-span-2 sm:flex-row sm:items-center">
          <p className="text-sm leading-6 text-slate-600">
            Enviar esta solicitud no genera cargos. Consulta el <Link className="underline" href="/politica-de-privacidad">aviso de privacidad</Link>.
          </p>
          <button type="submit" className="button-primary max-w-full shrink-0 disabled:translate-y-0 disabled:opacity-70" disabled={isSubmitting}>
            {isSubmitting ? "Enviando..." : "Solicitar demo"}
          </button>
        </div>
      </form>}
    </div>
  );
}
