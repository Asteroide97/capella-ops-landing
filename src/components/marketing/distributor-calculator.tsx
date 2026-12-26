"use client";

import { useMemo, useState } from "react";

import catalog from "@/lib/commercial.json";

const planOptions = catalog.plans;
const commissionRate = 0.3;

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: catalog.currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
}

export function DistributorCalculator() {
  const [selectedPlan, setSelectedPlan] = useState<(typeof planOptions)[number]["name"]>("Pro");
  const [customers, setCustomers] = useState(10);

  const activePlan = planOptions.find((plan) => plan.name === selectedPlan) ?? planOptions[1];
  const monthlyCommission = useMemo(() => activePlan.monthlyPrice * commissionRate, [activePlan.monthlyPrice]);
  const estimatedIncome = useMemo(() => monthlyCommission * customers, [customers, monthlyCommission]);

  return (
    <div className="surface-panel overflow-hidden p-6 sm:p-8">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-green-700">Simulador de comisiones</p>
          <h3 className="text-3xl font-semibold tracking-[-0.04em] text-ink">Elige un plan y el número de clientes</h3>
          <p className="text-sm leading-7 text-slate-700">
            El ejemplo usa una comisión del 30 % sobre la mensualidad durante los primeros 12 meses.
          </p>
          <p className="text-sm leading-7 text-slate-500">
            Importes en USD. La estimación se redondea al centavo después de sumar las comisiones. La base, los impuestos y la comisión final se definen en el convenio.
          </p>
        </div>

        <div className="control-card rounded-[26px] p-5 sm:p-6">
          <div className="flex flex-wrap gap-3">
            {planOptions.map((plan) => (
              <button
                key={plan.name} aria-pressed={selectedPlan === plan.name}
                type="button"
                onClick={() => setSelectedPlan(plan.name)}
                className={`min-h-11 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  selectedPlan === plan.name
                    ? "bg-pine text-white"
                    : "border border-[color:var(--line)] bg-white text-slate-700 hover:border-green-700 hover:text-green-800"
                }`}
              >
                {plan.name}
              </button>
            ))}
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-[22px] bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-green-700">Comisión por cliente</p>
              <p className="mt-3 text-3xl font-semibold tracking-[-0.05em] text-ink">{formatCurrency(monthlyCommission)}</p>
              <p className="mt-2 text-sm text-slate-600">Plan {activePlan.name} con referencia del 30% mensual.</p>
            </div>
            <div className="rounded-[22px] bg-pine p-4 text-white">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-green-100/80">Ingreso estimado</p>
              <p role="status" className="mt-3 text-3xl font-semibold tabular-nums tracking-[-0.05em] text-white">{formatCurrency(estimatedIncome)}</p>
              <p className="mt-2 text-sm text-green-100/80">{customers} clientes activos con plan {activePlan.name}.</p>
            </div>
          </div>

          <div className="mt-6">
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-semibold text-ink">Número de clientes</p>
              <p className="text-sm font-semibold text-green-800">{customers}</p>
            </div>
            <input
              type="range" aria-label="Número de clientes"
              min={1}
              max={50}
              value={customers}
              onChange={(event) => setCustomers(Number(event.target.value))}
              className="mt-2 min-h-11 w-full accent-[color:var(--primary)]"
            />
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {planOptions.map(plan => (
          <div key={plan.code} className="rounded-[22px] border border-[color:var(--line)] bg-white/85 p-4">
            <p className="text-sm font-semibold text-green-700">{plan.name}</p>
            <p className="mt-3 text-2xl font-semibold text-ink">{formatCurrency(plan.monthlyPrice * commissionRate)}</p>
            <p className="mt-2 text-sm text-slate-600">Ejemplo por cliente con mensualidad de {formatCurrency(plan.monthlyPrice)} USD.</p>
          </div>
        ))}
      </div>
    </div>
  );
}
