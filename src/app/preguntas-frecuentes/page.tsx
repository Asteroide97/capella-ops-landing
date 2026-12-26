import Link from "next/link";
import { InfoPage } from "@/components/sections/info-page";
import { questions } from "@/components/sections/guides";
import { pageMetadata } from "@/lib/seo";
import catalog from "@/lib/commercial.json";

export const metadata = pageMetadata("/preguntas-frecuentes", "Preguntas sobre la prueba, los planes y el pago",
  "Consulta cuándo empieza la prueba gratuita de Capella Ops, cómo contratar, qué incluyen los precios y cómo funcionan las renovaciones.");

const answers = [
  ...questions,
  ["¿Solicitar una demo inicia la prueba?", "No. La demo es una conversación con un asesor. La verificación por SMS marca el inicio de la prueba."],
  ["¿Cómo se calcula el precio anual?", "Los importes están en USD e incluyen IVA. El pago anual aplica un descuento del " + catalog.annualDiscount + " % sobre doce mensualidades y se redondea al centavo."],
  ["¿Cómo contrato o renuevo?", "Contacta a un asesor para confirmar el plan, el periodo, el total y la forma de pago antes de contratar o renovar."],
  ["¿Cuándo se hace efectiva la cancelación?", "Al finalizar el periodo pagado en curso. Consulta las condiciones de cancelación y reembolsos en los términos de servicio."]
];

export default function FAQPage() {
  return (
    <InfoPage label="Preguntas frecuentes" title="Antes de elegir un plan"
      intro="Revisa cómo funciona la prueba y qué necesitas para seguir usando Capella Ops cuando termine.">
      <dl className="divide-y divide-green-900/15">
        {answers.map(([q, a]) => (
          <div className="space-y-2 py-5" key={q}>
            <dt className="text-xl font-semibold">{q}</dt>
            <dd className="max-w-3xl leading-7 text-slate-700">{a}</dd>
          </div>
        ))}
      </dl>
      <p>Consulta los <Link href="/terminos-de-servicio" className="underline">términos de servicio</Link> o <Link href="/contacto" className="underline">contacta a un asesor</Link>.</p>
    </InfoPage>
  );
}
