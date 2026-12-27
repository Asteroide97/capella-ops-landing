import { lessons } from "@/lib/learning";
import { Resources } from "@/components/sections/resources";
import { Lessons } from "@/components/sections/lessons";
import Link from "next/link";
import { InfoPage } from "@/components/sections/info-page";
import { guides } from "@/lib/guides";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/ayuda", "Plantillas de inventario en Excel y calculadoras gratis",
  "Descarga plantillas de Excel con fórmulas para inventario, kardex, cotizaciones y corte de caja. Calcula márgenes y stock de seguridad sin registro.");

export default function HelpPage() {
  return (
    <InfoPage label="Ayuda" title="Herramientas gratuitas para tu negocio"
      intro="Descarga formatos para Excel y practica con cifras de ejemplo. Los cálculos se hacen en tu dispositivo y no necesitas una cuenta.">
      <nav aria-label="Recursos" className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        {[["calculadoras","Calculadoras"],["plantillas","Plantillas"],["guias","Guías"],["ejercicios","Ejercicios"]].map(([id,label])=>
          <a key={id} href={"#"+id} className="button-secondary">{label}</a>)}
      </nav>
      <Resources />
      <section className="space-y-4"><h2 className="text-3xl">Aprende con ejemplos</h2>
        <div className="grid gap-3 sm:grid-cols-2">{lessons.map(item=>
          <Link className="rounded-2xl border border-green-900/15 bg-white p-5 font-semibold text-green-900 hover:bg-green-50" href={"/"+item.slug} key={item.slug}>{item.title} →</Link>)}</div>
      </section>
      <section className="space-y-3">
        <h2 className="text-2xl">Ejercicios en video con datos de ejemplo</h2>
        <Link className="block font-semibold text-green-800 underline" href="/inventario-en-excel#video">Cómo encontrar un faltante en la hoja de inventario</Link>
        <Link className="block font-semibold text-green-800 underline" href="/software-de-inventario#video">Cómo ajustar el punto de reorden cuando cambia el plazo de entrega</Link>
      </section>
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
