import Link from "next/link";
import { InfoPage } from "@/components/sections/info-page";
import { questions } from "@/components/sections/guides";
import { pageMetadata } from "@/lib/seo";
import catalog from "@/lib/commercial.json";

export const metadata = pageMetadata("/preguntas-frecuentes", "Preguntas frecuentes sobre prueba, planes y pagos",
  "Consulta cuándo empieza la prueba gratuita de Capella Ops, cómo contratar, qué incluyen los precios y cómo funcionan las renovaciones.");

const answers = [
  ...questions,
  ["¿Solicitar una demo inicia la prueba?", "No. La demo es una conversación con un asesor. La verificación por correo electrónico marca el inicio de la prueba."],
  ["¿Cómo se calcula el precio anual?", "Los importes están en USD e incluyen IVA. El pago anual aplica un descuento del " + catalog.annualDiscount + " % sobre doce mensualidades y se redondea al centavo."],
  ["¿Cómo contrato o renuevo?", "Contacta a un asesor para confirmar el plan, el periodo, el total y la forma de pago antes de contratar o renovar."],
  ["¿Cuándo se hace efectiva la cancelación?", "Al finalizar el periodo pagado en curso. Consulta las condiciones de cancelación y reembolsos en los términos de servicio."]
];

export default function FAQPage() {
  return (
    <InfoPage label="Preguntas frecuentes" title="Antes de elegir un plan"
      intro="Revisa cómo funciona la prueba y qué necesitas para seguir usando Capella Ops cuando termine.">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@type": "FAQPage",
        mainEntity: answers.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } }))
      }) }} />
      {[
        { title: "Prueba y demostración", items: [0, 1, 5] },
        { title: "Funciones y límites", items: [2, 3, 4] },
        { title: "Pagos y renovación", items: [6, 7, 8] }
      ].map(group => (
        <section key={group.title}>
          <h2 className="mb-3 text-2xl">{group.title}</h2>
          {group.items.map(i => (
            <details key={answers[i][0]} className="border-t border-green-900/15">
              <summary className="cursor-pointer py-4 font-semibold">{answers[i][0]}</summary>
              <p className="max-w-3xl pb-5">{answers[i][1]}</p>
            </details>
          ))}
        </section>
      ))}
      <p>Consulta los <Link href="/terminos-de-servicio" className="underline">términos de servicio</Link> o <Link href="/contacto" className="underline">contacta a un asesor</Link>.</p>
    </InfoPage>
  );
}
