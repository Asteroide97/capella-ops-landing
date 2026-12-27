"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import catalog from "@/lib/commercial.json";
import { annualTotal, money, periodName } from "@/lib/pricing";
import { portalUrl } from "@/lib/site";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { PlanComparison } from "./plan-comparison";

type Period = "mensual" | "anual";

export function PricingSection({ initialPeriod = "mensual" }: { initialPeriod?: Period }) {
  const [period, setPeriod] = useState<Period>(initialPeriod);

  useEffect(() => {
    const restore = () => {
      const value = new URLSearchParams(window.location.search).get("periodo");
      setPeriod(value === "anual" || value === "mensual" ? value : initialPeriod);
    };
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, [initialPeriod]);

  function selectPeriod(value: Period) {
    setPeriod(value);
    const url = new URL(window.location.href);
    url.searchParams.set("periodo", value);
    window.history.replaceState(null, "", url);
  }

  const yearly = period === "anual";

  return (
    <Container className="pb-20 pt-10 sm:pt-14">
      <header className="mx-auto max-w-3xl text-center">
        <span className="eyebrow">Planes y precios</span>
        <h1 className="mt-4 text-balance text-4xl sm:text-5xl">Elige el plan para tu negocio</h1>
        <p className="mt-4 text-base leading-7">
          Prueba cualquier plan durante {catalog.trialDays} días desde la verificación por correo electrónico.
          No necesitas tarjeta y la prueba termina sin cargos. Un asesor confirma el importe y la forma de pago si decides contratar.
        </p>
        <div role="group" aria-label="Periodo de pago" data-yearly={yearly} className="billing-switch mt-6 inline-grid max-w-full grid-cols-2 rounded-full border bg-white p-1">
          {(["mensual", "anual"] as const).map(option => (
            <button
              type="button" key={option} aria-pressed={period === option} onClick={() => selectPeriod(option)}
              className={`relative min-h-11 rounded-full px-2 text-sm sm:px-5 font-semibold ${period === option ? "text-white" : "text-green-800"}`}
            >
              {periodName(option)}{option === "anual" && " −" + catalog.annualDiscount + "%"}
            </button>
          ))}
        </div>
        <p role="status" className="mt-3 text-sm text-slate-600">
          Precios en USD con IVA incluido. {yearly
            ? "Aplicamos el " + catalog.annualDiscount + " % de descuento a 12 mensualidades y redondeamos el total al centavo más cercano."
            : "El precio corresponde a un mes de servicio."}
        </p>
      </header>
      <div className="mt-7 grid grid-cols-1 gap-5 lg:grid-cols-3">
        {catalog.plans.map(plan => {
          const featured = plan.code === "pro";
          const annual = annualTotal(plan.monthlyPrice);
          return (
            <article key={plan.code} aria-label={"Plan " + plan.name}
              className={`flex min-w-0 flex-col rounded-[26px] border p-4 shadow-panel sm:p-6 xl:p-8 ${featured ? "border-pine bg-pine text-white" : "border-[color:var(--line)] bg-white text-ink"}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-2xl text-inherit">{plan.name}</h2>
                {featured && <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-900">Recomendado</span>}
              </div>
              <p className="mt-2 text-sm leading-6 text-inherit lg:min-h-12">{plan.description}</p>
              <p className="mt-5 flex flex-wrap items-baseline gap-x-2 text-inherit">
                <strong key={period} className="update text-3xl tracking-tight sm:text-4xl">{money(yearly ? annual : plan.monthlyPrice)}</strong>
                <span className="text-sm">{yearly ? "USD al año" : "USD al mes"}</span>
              </p>
              {yearly && <p className="mt-2 text-sm text-inherit">Ahorras {money(plan.monthlyPrice * 12 - annual)} USD al año.</p>}
              <p className="my-5 border-y border-green-500/30 py-3 text-sm font-semibold text-inherit">
                {plan.users} usuarios · {plan.warehouses === null ? "Varios almacenes*" : plan.warehouses + (plan.warehouses === 1 ? " almacén" : " almacenes")}
              </p>
              <ul className="mb-7 flex-1 space-y-3 text-sm">
                {plan.features.map(item => (
                  <li key={item} className="flex gap-2">
                    <span aria-hidden="true" className={featured ? "text-green-200" : "text-green-700"}>✓</span>
                    {item}
                  </li>
                ))}
              </ul>
              <ButtonLink className="w-full whitespace-normal text-center" href={`/demo?plan=${plan.code}&periodo=${period}`} variant={featured ? "secondary" : "primary"}>
                Solicitar demo de {plan.name}
              </ButtonLink>
            </article>
          );
        })}
      </div>
      <div className="my-7 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm font-semibold text-green-800">
        <a href="#comparar" className="underline underline-offset-4">Comparar funciones</a>
        <a href={portalUrl + "/registro"} className="button-primary">Iniciar prueba gratis</a>
        <Link href="/demo" className="underline underline-offset-4">Hablar con un asesor</Link>
      </div>
      <PlanComparison />
    </Container>
  );
}
