import { modules } from "@/lib/site";
import { ModuleCard } from "@/components/marketing/module-card";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

export function ModulesSection() {
  return (
    <section id="modulos" className="section-space scroll-mt-24">
      <Container className="space-y-10">
        <SectionHeading
          eyebrow="Módulos"
          title="¿Qué puedes hacer en cada plan?"
          description="Todos los planes incluyen compras e inventario. Compara las funciones adicionales de Pro y Total."
          align="center"
        />

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {modules.map((module) => (
            <ModuleCard key={module.title} {...module} />
          ))}
        </div>
      </Container>
    </section>
  );
}
