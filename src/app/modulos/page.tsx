import { GuideLinks } from "@/components/sections/guides";
import { pageMetadata } from "@/lib/seo";

import { moduleCatalog } from "@/lib/site";
import { PlanComparison } from "@/components/sections/plan-comparison";
import { ModuleCard } from "@/components/marketing/module-card";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

export const metadata = pageMetadata(
  "/modulos",
  "Módulos de inventario, POS, compras, CRM y proyectos",
  "Consulta las funciones de cada plan de Capella Ops, desde el kardex y las órdenes de compra hasta los tickets, las cotizaciones y los proyectos."
);

export default function ModulesPage() {
  return (
    <>
      <section className="section-space pb-10">
        <Container className="max-w-4xl">
          <div className="space-y-6">
            <span className="eyebrow">Módulos</span>
            <h1 className="text-balance text-5xl font-semibold tracking-[-0.05em] text-ink sm:text-6xl">
              Módulos que conectan inventario, ventas y operación
            </h1>
            <p className="max-w-2xl text-balance text-lg leading-8 text-slate-700">
              Capella Ops se adapta por módulos para que cada negocio use las herramientas que necesita según su etapa
              operativa.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/demo">Solicitar demo</ButtonLink>
              <ButtonLink href="/planes" variant="secondary">
                Ver planes
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>

      <section className="section-space pt-0">
        <Container className="space-y-10">
          <SectionHeading
            eyebrow="Cobertura funcional"
            title="Qué puedes hacer con cada módulo"
            description="Revisa las tareas de tu equipo y el plan que las incluye."
            align="center"
          />

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {moduleCatalog.map((module) => (
              <ModuleCard key={module.title} {...module} />
            ))}
          </div>
        </Container>
      </section>

      <section className="section-space pt-0">
        <Container className="space-y-10">
          <PlanComparison />
        </Container>
      </section>

      <GuideLinks />
      <section className="section-space pt-0">
        <Container>
          <div className="surface-panel p-8 sm:p-10 lg:p-12">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,0.92fr)_auto] lg:items-end">
              <div className="space-y-4">
                <span className="eyebrow">Escalabilidad</span>
                <h2 className="text-balance text-4xl font-semibold tracking-[-0.05em] text-ink sm:text-5xl">
                  Activa solo lo que necesitas hoy y escala cuando tu operación crezca.
                </h2>
                <p className="max-w-2xl text-lg leading-8 text-slate-700">
                  Revisa la cobertura por plan y decide qué combinación de módulos tiene más sentido para tu etapa.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                <ButtonLink href="/planes">Ver planes</ButtonLink>
                <ButtonLink href="/demo" variant="secondary">
                  Solicitar demo
                </ButtonLink>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
