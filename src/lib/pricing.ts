import catalog from "./commercial.json";

export function annualTotal(monthly: number) {
  return Math.round((monthly * 12 * (100 - catalog.annualDiscount)) / 100);
}

export function money(amount: number) {
  return new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 }).format(amount);
}

export function planByCode(value: unknown) {
  return catalog.plans.find(p => p.code === value);
}

export function periodName(value: unknown) {
  return value === "mensual" ? "Mensual" : value === "anual" ? "Anual" : "";
}

export function quotedPrice(name: string, period: string) {
  const plan = catalog.plans.find(p => p.name === name);
  if (!plan || (period !== "Mensual" && period !== "Anual")) return "";
  const yearly = period === "Anual";
  const amount = yearly ? annualTotal(plan.monthlyPrice) : plan.monthlyPrice;
  return money(amount) + " MXN al " + (yearly ? "año" : "mes") + " con IVA incluido";
}
