import { PartnerLink } from "@/components/marketing/partner-link";
import { pageMetadata } from "@/lib/seo";

import { moduleCatalog } from "@/lib/site";
import { DistributorCalculator } from "@/components/marketing/distributor-calculator";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

const whatsappUrl =
  "https://wa.me/528112548064?text=Hola,%20quiero%20ser%20distribuidor%20de%20Capella%20Ops";

const partnerBullets = [
  "Condiciones por convenio",
  "Comisiones según convenio",
  "Demostraciones por tipo de negocio",
  "Soporte comercial y técnico",
  "Ideal para consultores, agencias e implementadores"
];

const partnerSteps = [
  {
    title: "Te registras",
    description: "Solicitas acceso al programa de distribuidores y compartes el tipo de mercado que ya atiendes."
  },
  {
    title: "Presentas Capella Ops",
    description: "Usas materiales comerciales, demo y acompañamiento para prospectar y avanzar oportunidades reales."
  },
  {
    title: "Ganas por clientes activos",
    description: "Recibes comisión sobre clientes que se mantengan pagando su suscripción, según tu convenio comercial."
  }
];

export const metadata = pageMetadata(
  "/distribuidores",
  "Distribuidores de software de inventario y ventas",
  "Conoce el programa de Capella Ops para consultores, agencias e implementadores. Simula comisiones por plan y consulta las condiciones del convenio."
);

export default function DistributorsPage() {
  return (
    <>
      <section className="section-space pb-12">
        <Container className="grid gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-center">
          <div className="space-y-6">
            <span className="eyebrow">Programa comercial</span>
            <h1 className="text-balance text-5xl font-semibold tracking-[-0.05em] text-ink sm:text-6xl">
              Conviértete en distribuidor de Capella Ops
            </h1>
            <p className="max-w-2xl text-balance text-lg leading-8 text-slate-700">
              Lleva un sistema operativo empresarial a negocios que necesitan controlar inventario, ventas, clientes y
              proyectos desde un solo lugar.
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              {partnerBullets.map((bullet) => (
                <div key={bullet} className="flex items-center gap-3 border-t border-green-900/15 py-3">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-green-600" />
                  <p className="text-sm font-medium text-slate-700">{bullet}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={whatsappUrl} target="_blank" rel="noreferrer">
                Quiero ser distribuidor · WhatsApp
              </ButtonLink>
              <ButtonLink href="/demo" variant="secondary">
                Solicitar información
              </ButtonLink>
            </div>
          </div>

          <div className="surface-panel overflow-hidden p-6 sm:p-8">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-[24px] bg-pine p-5 text-white">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-green-100/80">Comisión sugerida</p>
                <p className="mt-3 text-4xl font-semibold tracking-[-0.05em] text-white">30%</p>
                <p className="mt-3 text-sm leading-7 text-green-100/80">
                  Ejemplo sobre la mensualidad durante los primeros 12 meses. La comisión depende del convenio firmado.
                </p>
              </div>
              <div className="rounded-[24px] border border-[color:var(--line)] bg-white/85 p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-green-700">Condiciones por convenio</p>
                <p className="mt-3 text-3xl font-semibold tracking-[-0.05em] text-ink">Apoyo en ventas</p>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  Puedes entrar al programa, usar la demo y apoyarte en materiales comerciales sin desarrollar un
                  producto propio.
                </p>
              </div>
              <div className="rounded-[24px] border border-[color:var(--line)] bg-white/85 p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-green-700">Ideal para partners</p>
                <p className="mt-3 text-3xl font-semibold tracking-[-0.05em] text-ink">B2B recurrente</p>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  Vendes una solución que resuelve operación y te deja una relación comercial más durable.
                </p>
              </div>
              <div className="rounded-[24px] border border-[color:var(--line)] bg-white/85 p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-green-700">Servicios extra</p>
                <p className="mt-3 text-3xl font-semibold tracking-[-0.05em] text-ink">Más valor por cuenta</p>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  Puedes sumar consultoría, implementación, soporte y capacitación como parte de tu oferta.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="pb-12">
        <Container>
          <h2 className="mb-3 text-3xl">Recursos para distribuidores y medios</h2>
          <p className="max-w-2xl leading-7">Usa la ficha para presentar Capella Ops en tu directorio o comparte un ejercicio de inventario con los negocios que atiendes.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a className="button-secondary" href="/recursos/capella-ops.txt" download>Descargar ficha comercial (TXT)</a>
            <ButtonLink href="/ayuda#plantillas">Ver recursos gratuitos</ButtonLink>
          </div>
          <PartnerLink />
        </Container>
      </section>
      <section className="section-space pt-0">
        <Container className="space-y-10">
          <SectionHeading
            eyebrow="Ingresos estimados"
            title="¿Cuánto puedes ganar?"
            description="Calcula un ejemplo de ingresos por clientes activos. La comisión final se acuerda por convenio."
            align="center"
          />
          <DistributorCalculator />
        </Container>
      </section>

      <section className="section-space pt-0">
        <Container className="space-y-10">
          <SectionHeading
            eyebrow="Cómo funciona"
            title="Tres pasos para entrar al programa y empezar a vender."
            description="Solicita tu registro, presenta la plataforma y recibe la comisión acordada por los clientes activos."
            align="center"
          />
          <div className="grid gap-5 xl:grid-cols-3">
            {partnerSteps.map((step, index) => (
              <article key={step.title} className="control-card rounded-[26px] p-7">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-green-700">Paso 0{index + 1}</p>
                <h2 className="mt-4 text-3xl">{step.title}</h2>
                <p className="mt-4 text-sm leading-7 text-slate-600">{step.description}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="section-space pt-0">
        <Container className="grid gap-10 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)]">
          <SectionHeading
            eyebrow="Qué vendes"
            title="Qué incluye cada plan para tus clientes"
            description="Todos los planes incluyen inventario y compras. Pro y Total permiten vender en mostrador. Total añade CRM y proyectos."
          />

          <div className="surface-panel p-6 sm:p-8">
            <div className="grid gap-4 sm:grid-cols-2">
              {moduleCatalog.map((module) => (
                <div key={module.title} className="rounded-[22px] border border-[color:var(--line)] bg-white/85 px-4 py-4">
                  <p className="text-sm font-semibold text-ink">{module.title}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {module.status} · {module.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section className="section-space pt-0">
        <Container>
          <div className="surface-panel p-8 sm:p-10 lg:p-12">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,0.95fr)_auto] lg:items-end">
              <div className="space-y-4">
                <span className="eyebrow">Siguiente paso</span>
                <h2 className="text-balance text-4xl font-semibold tracking-[-0.05em] text-ink sm:text-5xl">
                  Haz crecer tu negocio con Capella Ops
                </h2>
                <p className="max-w-2xl text-lg leading-8 text-slate-700">
                  Cuéntanos por WhatsApp a qué negocios atiendes y revisemos juntos las condiciones del convenio.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                <ButtonLink href={whatsappUrl} target="_blank" rel="noreferrer">
                  Quiero ser distribuidor · WhatsApp
                </ButtonLink>
                <ButtonLink href="/demo" variant="secondary">
                  Solicitar información
                </ButtonLink>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
