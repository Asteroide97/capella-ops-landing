import { guides } from "@/lib/guides";
import { lessons } from "@/lib/learning";
import { pageMetadata } from "@/lib/seo";

import catalog from "@/lib/commercial.json";
import { planByCode, periodName } from "@/lib/pricing";
import { DemoForm } from "@/components/forms/demo-form";
import { Container } from "@/components/ui/container";

export const metadata = pageMetadata(
  "/demo",
  "Demostración de inventario y ventas para tu negocio",
  "Cuéntanos cómo gestionas compras, almacenes y ventas. Un asesor te mostrará qué funciones de Capella Ops puede usar tu equipo según el plan."
);

type Query = Record<string, string | string[] | undefined>;

export default async function DemoPage({ searchParams }: { searchParams: Promise<Query> }) {
  const { plan, periodo, tema } = await searchParams;
  const topic = lessons.find(item=>item.slug===tema) ?? guides.map(g=>({slug:g.slug,name:g.title})).find(g=>g.slug===tema);
  const selected = planByCode(plan)?.name ?? "";
  const cycle = periodName(periodo);
  return (
    <section className="section-space">
      <Container className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div className="min-w-0 space-y-6">
          <span className="eyebrow">Demo comercial</span>
          <h1 className="text-balance text-4xl font-semibold tracking-[-0.05em] text-ink sm:text-5xl lg:text-6xl">
            Solicita una demo de Capella Ops
          </h1>
          <p className="max-w-xl text-lg leading-8 text-slate-700">
            {topic ? "¿Te interesa el tema «"+topic.name+"»? Pide un recorrido con datos de ejemplo y revisa qué funciones cubren tu caso sin compartir archivos." : "Cuéntanos qué necesitas controlar. Un asesor te ayudará a elegir el plan y a revisar las funciones que usaría tu equipo."}
          </p>

          <a className="button-primary lg:hidden" href="#solicitud">Ir al formulario</a>
          <div className="surface-panel p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-green-700">Qué puedes esperar</p>
            <div className="mt-5 space-y-4">
              {[
                "Consulta entradas, salidas y existencias en un almacén de ejemplo.",
                "Revisa si tu negocio necesita punto de venta, CRM o proyectos.",
                "La prueba de " + catalog.trialDays + " días empieza al verificar tu correo electrónico. Solicitar una demo no la inicia."
              ].map((item) => (
                <div key={item} className="flex items-start gap-3 rounded-[20px] border border-[color:var(--line)] bg-white/85 px-4 py-4">
                  <span className="mt-1 h-2.5 w-2.5 rounded-full bg-green-600" />
                  <p className="text-sm leading-7 text-slate-700">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <DemoForm topic={topic?.name} key={selected + "-" + cycle + (topic?.slug ?? "")} initialPlan={selected} initialPeriod={cycle} />
      </Container>
    </section>
  );
}
