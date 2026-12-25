import { flowSteps } from "@/lib/site";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

export function FlowSection() {
  return (
    <section className="section-space pt-0">
      <Container className="space-y-10">
        <SectionHeading
          eyebrow="Flujo operativo"
          title="Compra → Inventario → Venta → Cliente → Seguimiento → Reporte"
          description="Ejemplo de trabajo con el plan Total. Cada paso se registra en su módulo según los permisos del equipo."
          align="center"
        />

        <div className="surface-panel overflow-hidden p-6 sm:p-8">
          <div className="grid gap-4 lg:grid-cols-6">
            {flowSteps.map((step, index) => (
              <div key={step} className="relative">
                <div className="control-card flex h-full min-h-[140px] flex-col justify-between p-5">
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-green-700">
                    Etapa {index + 1}
                  </span>
                  <h3 className="text-2xl">{step}</h3>
                  <p className="text-sm leading-6 text-slate-600">
                    {index === 0 && "Emite una orden de compra al proveedor."}
                    {index === 1 && "Recibe los materiales y revisa las existencias."}
                    {index === 2 && "Registra una venta en un turno de caja abierto."}
                    {index === 3 && "Consulta la ficha del cliente en el CRM."}
                    {index === 4 && "Prepara una cotización para una oportunidad."}
                    {index === 5 && "Revisa las ventas del periodo."}
                  </p>
                </div>

                {index < flowSteps.length - 1 ? (
                  <div className="pointer-events-none absolute right-[-10px] top-1/2 hidden h-px w-5 -translate-y-1/2 bg-green-700/35 lg:block" />
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
