import catalog from "@/lib/commercial.json";
import { portalUrl } from "@/lib/site";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";

export function CTASection() {
  return (
    <section className="section-space pt-10">
      <Container>
        <div className="surface-panel overflow-hidden p-8 sm:p-10 lg:p-12">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_auto] lg:items-end">
            <div className="space-y-4">
              <span className="eyebrow">Siguiente paso</span>
              <h2 className="text-balance text-4xl font-semibold tracking-[-0.05em] text-ink sm:text-5xl">
                Prueba Capella Ops con tu equipo
              </h2>
              <p className="max-w-2xl text-lg leading-8 text-slate-700">
                Elige el plan que quieras probar. Los {catalog.trialDays} días gratuitos comienzan al verificar tu correo electrónico.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <ButtonLink href={portalUrl + "/registro"}>Crear empresa</ButtonLink>
              <ButtonLink href="/demo" variant="secondary">Solicitar demo</ButtonLink>
              <ButtonLink href="/planes" variant="secondary">
                Ver planes
              </ButtonLink>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
