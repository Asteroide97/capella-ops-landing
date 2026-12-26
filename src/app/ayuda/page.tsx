import { Resources } from "@/components/sections/resources";
import { Lessons } from "@/components/sections/lessons";
import Link from "next/link";
import { InfoPage } from "@/components/sections/info-page";
import { guides } from "@/lib/guides";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/ayuda", "Plantillas de inventario para Excel y calculadoras gratis",
  "Descarga plantillas de inventario, kardex y corte de caja. Calcula precios, márgenes y stock de seguridad sin crear una cuenta.");

export default function HelpPage() {
  return (
    <InfoPage label="Ayuda" title="Recursos gratuitos para tu negocio"
      intro="Descarga formatos para Excel y practica con cifras de ejemplo. Los cálculos se hacen en tu dispositivo y no necesitas una cuenta.">
      <nav aria-label="Recursos" className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        {[["calculadoras","Calculadoras"],["plantillas","Plantillas"],["guias","Guías"],["ejercicios","Ejercicios"]].map(([id,label])=>
          <a key={id} href={"#"+id} className="button-secondary">{label}</a>)}
      </nav>
      <Resources />
      <Lessons />
      <h2 id="ejercicios" className="scroll-mt-28 text-2xl">Herramientas por tarea</h2>
      <ul className="grid gap-x-8 sm:grid-cols-2">
        {guides.map(guide => (
          <li key={guide.slug} className="border-t border-green-900/15">
            <Link className="block space-y-1 py-5 text-green-900 hover:underline" href={"/" + guide.slug + "#herramienta"}>
              <strong className="block text-lg">{guide.action} <span aria-hidden>→</span></strong>
              <span className="block text-sm text-slate-600">{guide.title}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p>Para dudas sobre tu cuenta, consulta las <Link href="/preguntas-frecuentes" className="underline">preguntas frecuentes</Link> o <Link href="/contacto" className="underline">escribe a soporte</Link>.</p>
    </InfoPage>
  );
}
