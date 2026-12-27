import { StockVideo } from "./stock-evidence";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { lessons } from "@/lib/learning";
import { guides } from "@/lib/guides";
import { origin } from "@/lib/seo";
import { Comparison, StockPractice } from "./stock-practice";

export function LearningPage({item}:{item:typeof lessons[number]}) {
  const excel=item.file==="inventario";
  const crumbs=[["Inicio","/"],["Herramientas","/ayuda"],[item.name,"/"+item.slug]];
  const schema={"@context":"https://schema.org","@graph":[
    {"@type":"BreadcrumbList",itemListElement:crumbs.map(([name,path],i)=>({"@type":"ListItem",position:i+1,name,item:origin+path}))},
    {"@type":"Article",headline:item.title,description:item.summary,mainEntityOfPage:origin+"/"+item.slug,
      author:{"@type":"Organization",name:"Capella Ops",url:origin+"/nosotros"},inLanguage:"es-MX"}
  ]};
  return <Container><article className="mx-auto max-w-3xl space-y-9 py-12 sm:py-20">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/>
    <nav className="flex flex-wrap gap-3 text-sm font-semibold text-green-900" aria-label="Ruta de navegación">
      <Link href="/">Inicio</Link> / <Link href="/ayuda">Herramientas</Link> / {item.name}
    </nav>
    <header className="space-y-5">
      <h1 className="text-balance text-4xl sm:text-6xl">{item.title}</h1>
      <p className="text-lg leading-8">{item.summary}</p>
      {item.file && <div className="flex flex-wrap gap-3">
        <a href={"/recursos/"+item.file+".xlsx"} download className="button-primary">Descargar Excel gratis ↓</a>
        {excel && <a href="#simulador" className="button-secondary">Probar simulador</a>}
        {item.file!=="cotizacion" && <a className="button-secondary" download href={"/recursos/"+item.file+".csv"}>Descargar CSV ↓</a>}
      </div>}
    </header>
    <section className="space-y-4"><h2 className="text-3xl">{item.question}</h2><p>{item.answer}</p>
      <ol className="guide-steps">{item.steps.map(s=><li key={s}>{s}</li>)}</ol>
    </section>
    <aside className="space-y-3 rounded-3xl bg-pine p-6 text-white sm:p-9">
      <h2 className="text-xl text-white">Ejemplo práctico</h2><p className="text-white">{item.example}</p>
    </aside>
    {excel && <><StockPractice/><StockVideo clip="saldos"/><Comparison/>
      <Link href="/software-de-inventario#comparar" className="block font-semibold text-green-800 underline">Comparar Excel, Capella Ops, Odoo y Zoho para reponer mercancía →</Link></>}
    <section className="space-y-4"><h2 className="text-2xl">Siguiente paso</h2>
      {item.next.map(slug=><Link key={slug} className="block font-semibold text-green-800 underline" href={"/"+slug}>
        {[...lessons,...guides].find(g=>g.slug===slug)?.title} →</Link>)}
      <Link className="button-primary" href={"/demo?tema="+item.slug}>Solicitar una demo</Link>
    </section>
    <footer className="border-t pt-5 text-sm">Guía de <Link className="underline" href="/nosotros">Capella Ops</Link> · Datos de ejemplo · <Link href="/contacto" className="underline">Sugerir una corrección</Link></footer>
  </article></Container>;
}
