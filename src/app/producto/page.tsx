import { pageMetadata } from "@/lib/seo";

import {
  flowSteps,
  productBusinessFit,
  productDifferentiators,
  productProblems
} from "@/lib/site";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

import { ProductMockup } from "@/components/marketing/product-mockup";

export const metadata = pageMetadata(
  "/producto",
  "Software de gestión empresarial para compras y ventas",
  "Controla inventario, compras, almacenes y ventas desde un solo sistema. Conoce Capella Ops y pruébalo gratis durante 15 días."
);

export default function ProductPage() {
  return (
    <>
      <section className="section-space pb-10">
        <Container className="grid gap-10 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-center">
          <div className="space-y-6">
            <span className="eyebrow">Producto</span>
            <h1 className="text-balance text-5xl font-semibold tracking-[-0.05em] text-ink sm:text-6xl">
              Sistema de gestión para pequeñas empresas
            </h1>
            <p className="max-w-2xl text-balance text-lg leading-8 text-slate-700">
              Capella Ops centraliza inventario, ventas, clientes, compras, proyectos y reportes para que tu
              operación deje de depender de hojas separadas, mensajes sueltos y procesos manuales.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/demo">Solicitar demo</ButtonLink>
              <ButtonLink href="/planes" variant="secondary">
                Ver planes
              </ButtonLink>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {[
                "Inventario conectado",
                "Ventas con contexto",
                "Reportes más claros"
              ].map((item) => (
                <div key={item} className="rounded-[20px] border border-[color:var(--line)] bg-white/85 px-4 py-4">
                  <p className="text-sm font-semibold text-ink">{item}</p>
                </div>
              ))}
            </div>
          </div>

          <div id="recorrido" className="mx-auto w-full max-w-[590px] min-w-0 scroll-mt-28"><ProductMockup /></div>
        </Container>
      </section>

      <section className="section-space pt-0">
        <Container className="space-y-10">
          <SectionHeading
            eyebrow="Qué resuelve"
            title="Capella Ops ataca los puntos donde la operación empieza a perder control."
            description="La plataforma resuelve fricción operativa antes de que el crecimiento la convierta en retrasos, errores y baja visibilidad."
            align="center"
          />

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {productProblems.map((problem) => (
              <article key={problem.title} className="control-card rounded-[24px] p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-green-700">Punto crítico</p>
                <h2 className="mt-4 text-2xl">{problem.title}</h2>
                <p className="mt-3 text-sm leading-7 text-slate-600">{problem.description}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="section-space pt-0">
        <Container className="space-y-10">
          <SectionHeading
            eyebrow="Cómo funciona"
            title="De la orden de compra al reporte de ventas"
            description="Este ejemplo reúne funciones del plan Total. Consulta la comparación de planes para ver qué incluye cada uno."
            align="center"
          />

          <div className="surface-panel overflow-hidden p-6 sm:p-8">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {flowSteps.map((step, index) => (
                <div key={step} className="border-t border-green-900/20 py-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-green-700">Etapa {index + 1}</p>
                  <h3 className="mt-2 text-2xl">{step}</h3>
                  <p className="mt-2">{["Crea una orden para el proveedor.", "Coteja la recepción con el pedido.", "Emite el ticket en el turno de caja.", "Consulta la ficha del cliente.", "Prepara la siguiente cotización.", "Revisa las ventas del periodo."][index]}</p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section className="section-space pt-0">
        <Container className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <SectionHeading
            eyebrow="Encaje operativo"
            title="Sirve para negocios que ya necesitan más orden, trazabilidad y visibilidad."
            description="No está pensado para operar como una herramienta aislada, sino como una base de control para equipos con más movimiento."
          />

          <div className="grid gap-4 sm:grid-cols-2">
            {productBusinessFit.map((item) => (
              <div key={item} className="rounded-[24px] border border-[color:var(--line)] bg-white/85 p-5">
                <p className="text-sm leading-7 text-slate-700">{item}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="section-space pt-0">
        <Container className="space-y-10">
          <SectionHeading
            eyebrow="Diferenciadores"
            title="Una plataforma pensada para operar mejor, no solo para capturar datos."
            description="La propuesta combina control operativo, configuración por capas y visibilidad suficiente para decidir más rápido."
            align="center"
          />

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-5">
            {productDifferentiators.map((item, index) => (
              <article
                key={item.title}
                className={`rounded-[24px] border p-5 ${
                  index === 0
                    ? "border-green-700/20 bg-pine text-white"
                    : "border-[color:var(--line)] bg-white/85"
                }`}
              >
                <h2 className={`text-xl font-semibold ${index === 0 ? "text-white" : "text-ink"}`}>{item.title}</h2>
                <p className={`mt-3 text-sm leading-7 ${index === 0 ? "text-green-100/80" : "text-slate-600"}`}>
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="section-space pt-0">
        <Container>
          <div className="surface-panel p-8 sm:p-10 lg:p-12">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,0.92fr)_auto] lg:items-end">
              <div className="space-y-4">
                <span className="eyebrow">Siguiente paso</span>
                <h2 className="text-balance text-4xl font-semibold tracking-[-0.05em] text-ink sm:text-5xl">
                  Ordena tu operación antes de que el crecimiento la vuelva más difícil de controlar.
                </h2>
                <p className="max-w-2xl text-lg leading-8 text-slate-700">
                  Revisa cómo se vería tu proceso dentro de Capella Ops y qué plan hace sentido para empezar.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                <ButtonLink href="/demo">Solicitar demo</ButtonLink>
                <ButtonLink href="/planes" variant="secondary">
                  Ver planes
                </ButtonLink>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
