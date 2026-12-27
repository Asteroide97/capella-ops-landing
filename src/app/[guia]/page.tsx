import { StockVideo, Replenishment } from "@/components/sections/stock-evidence";
import { lessons } from "@/lib/learning";
import { LearningPage } from "@/components/sections/learning";
import { Comparison } from "@/components/sections/stock-practice";
import { ProjectGuide } from "@/components/sections/project-guide";
import { GuideTool } from "@/components/sections/guide-tool";
import { HardwareLesson } from "@/components/sections/hardware-lesson";
import catalog from "@/lib/commercial.json";
import { planByCode, money } from "@/lib/pricing";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { guides } from "@/lib/guides";
import { pageMetadata, origin } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return [...guides,...lessons].map(({ slug }) => ({ guia: slug }));
}

type Props = { params: Promise<{ guia: string }> };

async function getGuide({ params }: Props) {
  const { guia } = await params;
  return [...guides,...lessons].find(item => item.slug === guia) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const guide = await getGuide(props);
  return pageMetadata("/" + guide.slug, guide.title, "summary" in guide ? guide.summary : guide.description);
}

export default async function GuidePage(props: Props) {
  const guide = await getGuide(props);
  if ("summary" in guide) return <LearningPage item={guide}/>;
  const readings = lessons.filter(l=>l.next.includes(guide.slug));
  const plan = planByCode(guide.plan)!;
  const related = guides.find(item => item.slug === guide.related);
  return (
    <Container>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        itemListElement: [["Inicio", "/"], ["Herramientas", "/ayuda"], [guide.title, "/" + guide.slug]]
          .map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: origin + path }))
      }) }} />
      <article className="mx-auto max-w-3xl space-y-10 py-12 sm:py-20">
        <header className="space-y-5">
          <nav aria-label="Ruta de navegación" className="flex flex-wrap gap-2 text-sm font-semibold text-green-800">
            <Link href="/">Inicio</Link><span aria-hidden>/</span><Link href="/ayuda">Herramientas</Link>
            <span aria-hidden>/</span><span aria-current="page">{guide.label}</span>
          </nav>
          <h1 className="text-balance text-4xl sm:text-6xl">{guide.title}</h1>

          <p className="text-lg leading-8">{guide.description}</p>
          <a className="button-primary" href="#herramienta">{guide.action}</a>
          {guide.slug==="software-para-ferreterias" && <p><a className="font-semibold text-green-800 underline" href="#cajas">Ver el ejercicio y descargar la plantilla de Excel</a></p>}
          {guide.slug==="gestion-de-proyectos" && <nav aria-label="Recursos del proyecto" className="flex flex-wrap gap-x-5 gap-y-3 font-semibold text-green-800 underline underline-offset-4">
            <a href="#plantillas-proyecto">Plantillas de Excel</a>
            <a href="#avance">Calcular avance</a>
            <a href="#entrega">Revisar plazo</a>
          </nav>}
          {guide.slug==="software-de-inventario" && <p><a className="font-semibold text-green-800 underline" href="#comparar">Comparar cuatro formas de reponer mercancía</a></p>}
        </header>
        <section className="space-y-5">
          <h2 className="text-3xl">{guide.how}</h2>
          <ol className="guide-steps">
            {guide.steps.map(step => <li key={step} className="pl-2">{step}</li>)}
          </ol>
        </section>
        <GuideTool key={guide.slug} slug={guide.slug} />
        {guide.slug==="software-para-ferreterias" && <HardwareLesson />}
        {guide.slug==="gestion-de-proyectos" && <ProjectGuide />}
        {guide.slug==="software-de-inventario" && <><StockVideo clip="reorden"/><Replenishment/><Comparison/></>}
        {readings.length>0 && <section className="space-y-3"><h2 className="text-2xl">Recursos relacionados</h2>
          {readings.map(item=><Link key={item.slug} href={"/"+item.slug} className="block font-semibold text-green-800 underline">{item.title} →</Link>)}
        </section>}
        <Link className="block font-semibold text-green-800 underline" href="/modulos">Ver todos los módulos</Link>
        <section className="surface-panel space-y-4 p-6 sm:p-9">
          <h2 className="text-2xl">{guide.question}</h2>
          <p>{guide.answer}</p>
          {related && <Link className="inline-block font-semibold text-green-800 underline underline-offset-4" href={"/" + related.slug}>{related.title}</Link>}
        </section>
        <section className="space-y-4">
          <h2 className="text-2xl">{guide.offer}</h2>
          <p>Desde el plan {plan.name} por {money(plan.monthlyPrice)} USD al mes con IVA incluido. Prueba el plan durante {catalog.trialDays} días sin tarjeta ni cargos al finalizar. La prueba comienza al verificar tu correo electrónico.</p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/planes">Comparar planes y precios</ButtonLink>
            <ButtonLink href={"/demo?plan=" + plan.code + "&periodo=mensual"} variant="secondary">Solicitar demo de {plan.name}</ButtonLink>
          </div>
        </section>
      </article>
    </Container>
  );
}
