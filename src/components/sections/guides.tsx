import Link from "next/link";
import { Container } from "@/components/ui/container";
import { guides } from "@/lib/guides";
import catalog from "@/lib/commercial.json";

export function GuideLinks() {
  return (
    <section className="pb-16">
      <Container>
        <h2 className="mb-6 text-3xl sm:text-4xl">Guías para gestionar tu negocio</h2>
        <Link prefetch={false} href="/ayuda" className="mb-4 inline-block font-semibold text-green-800 underline">Ver plantillas, calculadoras y guías gratuitas</Link>
        <Link prefetch={false} href="/inventario-en-excel" className="mb-4 block font-semibold text-green-800 underline">Descargar inventario en Excel con fórmulas</Link>
        <ul className="grid gap-x-12 lg:grid-cols-2">
          {guides.map(guide => (
            <li className="border-b border-green-900/15" key={guide.slug}>
              <Link prefetch={false} href={"/" + guide.slug} className="block py-4 font-semibold text-green-900 hover:underline">
                {guide.title}
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

export const questions = [
  ["¿Necesito tarjeta para probar Capella Ops?", "No. La prueba termina sin cargos. Si no contratas un plan, se suspende el acceso a los módulos operativos."],
  ["¿Cuándo empieza la prueba gratuita?", `Los ${catalog.trialDays} días empiezan cuando verificas tu correo electrónico. Puedes probar cualquiera de los tres planes.`],
  ["¿Qué plan necesito para vender en mostrador?", "Pro y Total incluyen punto de venta, tickets y turnos de caja. Básico incluye inventario y compras para un almacén."],
  ["¿Cuántos almacenes puedo gestionar?", "Básico incluye un almacén y Pro hasta tres. Total admite varios almacenes. Si necesitas más de tres, confirma la capacidad con un asesor."],
  ["¿El propietario cuenta como usuario?", "Sí. El límite de cada plan incluye al propietario. Cada persona accede a las funciones según su rol y los almacenes asignados."]
];

export function Questions() {
  return (
    <section>
      <Container>
        <div className="surface-panel p-6 sm:p-10">
          <h2 className="mb-5 text-3xl sm:text-4xl">Preguntas frecuentes sobre Capella Ops</h2>
          {questions.map(([question, answer]) => (
            <details key={question} className="border-t border-green-900/15">
              <summary className="cursor-pointer py-4 font-semibold">{question}</summary>
              <p className="max-w-3xl pb-5">{answer}</p>
            </details>
          ))}
          <Link className="mt-4 inline-block font-semibold text-green-800 underline" href="/preguntas-frecuentes">Ver todas las preguntas</Link>
        </div>
      </Container>
    </section>
  );
}
