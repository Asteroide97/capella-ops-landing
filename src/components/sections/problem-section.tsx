import { painPoints } from "@/lib/site";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

export function ProblemSection() {
  return (
    <section id="producto" className="section-space scroll-mt-24">
      <Container className="grid gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-14">
        <SectionHeading
          eyebrow="El problema"
          title="¿Qué se pierde entre la compra y la venta?"
          description="Si almacén y mostrador usan hojas distintas, una venta puede dejar existencias desactualizadas. El equipo termina contando de nuevo antes de aceptar otro pedido."
        />

        <div className="border-t border-green-900/20">
          <div className="divide-y divide-green-900/15">
            {painPoints.map((pain) => (
              <div key={pain} className="py-5">
                <div className="flex items-start gap-4">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-green-600" />
                  <p className="text-base leading-7 text-slate-700">{pain}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
