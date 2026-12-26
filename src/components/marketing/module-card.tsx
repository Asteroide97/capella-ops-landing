import Link from "next/link";

const resources: Record<string, [string,string]> = {
  "Inventario": ["software-de-inventario", "Calcular el punto de reorden"],
  "POS / Ventas": ["punto-de-venta", "Simular una venta"],
  "CRM": ["crm-para-pymes", "Comparar cotizaciones"],
  "Compras": ["gestion-de-compras", "Revisar una orden de compra"],
  "Proyectos": ["gestion-de-proyectos", "Crear un cronograma"],
  "Reportes de ventas": ["sistema-de-inventario-y-ventas", "Conciliar el inventario"]
};

type ModuleCardProps = {
  title: string;
  status: string;
  description: string;
  bullets: readonly string[];
};

export function ModuleCard({ title, status, description, bullets }: ModuleCardProps) {
  const [slug, action] = resources[title];
  return (
    <article className="flex min-w-0 flex-col border-t border-green-900/20 py-6 sm:pr-5">
      <div className="space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-green-700">{status}</p>
            <h3 className="mt-2 text-2xl">{title}</h3>
          </div>
        </div>
        <p>{description}</p>
        <ul className="space-y-3 text-sm text-slate-700">
          {bullets.map((bullet) => (
            <li key={bullet} className="flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-green-600" />
              <span>{bullet}</span>
            </li>
          ))}
        </ul>
      </div>
      <Link href={"/" + slug + "#herramienta"} className="mt-auto inline-flex items-center gap-2 pt-6 font-semibold text-green-700 hover:underline">{action} <span aria-hidden>→</span></Link>
    </article>
  );
}
