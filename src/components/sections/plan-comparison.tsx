import catalog from "@/lib/commercial.json";
import { annualTotal, money } from "@/lib/pricing";

type Plan = (typeof catalog.plans)[number];
const rows: Array<[string, (p: Plan) => string]> = [
  ["Mensual", p => money(p.monthlyPrice)],
  ["Anual", p => money(annualTotal(p.monthlyPrice))],
  ["Usuarios (incluye al propietario)", p => String(p.users)],
  ["Almacenes", p => p.warehouses === null ? "Varios*" : String(p.warehouses)],
  ["Inventario y kardex", p => p.modules.includes("inventory") ? "Sí" : "No"],
  ["Compras y proveedores", p => p.modules.includes("inventory") ? "Sí" : "No"],
  ["Punto de venta y caja", p => p.modules.includes("pos") ? "Sí" : "No"],
  ["CRM y cotizaciones", p => p.modules.includes("crm") ? "Sí" : "No"],
  ["Gestión de proyectos", p => p.modules.includes("pm") ? "Sí" : "No"]
];

export function PlanComparison() {
  return (
    <section id="comparar" className="scroll-mt-24">
      <h2 className="mb-3 text-3xl sm:text-4xl">Compara los planes</h2>
      <p className="mb-6 text-sm">
        Precios en USD con IVA incluido. El total anual ya incluye el {catalog.annualDiscount} % de descuento
        sobre 12 mensualidades y se redondea al centavo más cercano.
      </p>
      <div className="overflow-hidden rounded-2xl border border-[color:var(--line)] bg-white">
        <table className="w-full table-fixed [overflow-wrap:anywhere] text-left text-xs sm:text-base">
          <caption className="sr-only">Precios, usuarios, almacenes y funciones de cada plan</caption>
          <thead className="bg-pine text-white">
            <tr>
              <th scope="col" className="w-[40%] px-2 py-4 sm:px-5">Incluido</th>
              {catalog.plans.map(plan => <th scope="col" className="text-center" key={plan.code}>{plan.name}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map(([title, show]) => (
              <tr key={title} className="border-t border-[color:var(--line)] even:bg-green-50/40">
                <th scope="row" className="px-2 py-3 font-medium sm:px-5">{title}</th>
                {catalog.plans.map(plan => (
                  <td key={plan.code} className={show(plan) === "No" ? "text-center text-slate-500" : "text-center font-semibold text-green-800"}>
                    {show(plan)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-sm">* Si necesitas más de tres almacenes, confirma la capacidad que requiere tu empresa con nuestro equipo.</p>
      <p className="mt-1 text-sm">Cada persona accede a las funciones de su plan según su rol y los almacenes asignados.</p>
    </section>
  );
}
