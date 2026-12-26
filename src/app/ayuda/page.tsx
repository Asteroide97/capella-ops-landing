import Link from "next/link";
import { InfoPage } from "@/components/sections/info-page";
import { guides } from "@/lib/guides";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/ayuda", "Ayuda y herramientas para tu negocio",
  "Calcula el punto de reorden, revisa un kardex, descarga una lista de cierre o planifica una entrega con ejercicios gratuitos de Capella Ops.");

export default function HelpPage() {
  return (
    <InfoPage label="Ayuda" title="¿Qué necesitas resolver hoy?"
      intro="Elige una tarea para abrir su ejercicio. Ajusta las cifras de ejemplo y revisa el resultado sin crear una cuenta ni modificar tus registros.">
      <h2 className="text-2xl">Herramientas por tarea</h2>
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
