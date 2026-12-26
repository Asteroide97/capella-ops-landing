import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

export function SolutionSection() {
  return (
    <section className="section-space pt-0">
      <Container className="surface-panel overflow-hidden p-6 sm:p-8 lg:p-10">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:gap-12">
          <SectionHeading
            eyebrow="La solución"
            title="¿Qué pasó con el último pedido?"
            description="Registra la recepción en el almacén correspondiente. Si el conteo no coincide, consulta el kardex para identificar las entradas, salidas y ajustes de cada material."
          />

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["Acceso por almacén", "Asigna a cada empleado los almacenes en los que puede operar."],
              ["Historial de movimientos", "Consulta las entradas y salidas de cada material en el kardex."],
              ["Ventas en mostrador", "En Pro y Total puedes registrar ventas y revisar los turnos de caja."],
              ["Seguimiento comercial", "En Total puedes registrar oportunidades y preparar cotizaciones."]
            ].map(([title, detail], index) => (
              <div
                key={title}
                className={`rounded-[24px] border p-5 ${
                  index === 0
                    ? "border-green-700/20 bg-pine text-white"
                    : "border-[color:var(--line)] bg-white/80 text-slate-700"
                }`}
              >
                <p className={`text-lg font-semibold ${index === 0 ? "text-white" : "text-ink"}`}>{title}</p>
                <p className={`mt-3 text-sm leading-7 ${index === 0 ? "text-green-100/85" : "text-slate-600"}`}>
                  {detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
