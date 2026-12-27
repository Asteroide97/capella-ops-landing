import { pageMetadata, origin } from "@/lib/seo";
import { PricingSection } from "@/components/sections/pricing-section";

import catalog from "@/lib/commercial.json";
import { annualTotal } from "@/lib/pricing";

export const metadata = pageMetadata(
  "/planes",
  `Precios y planes de inventario desde $${catalog.plans[0].monthlyPrice} USD/mes`,
  "Compara precios de inventario y punto de venta en USD con IVA incluido, por mes o por año. Consulta los límites de usuarios y almacenes y elige qué plan probar."
);


export default function PlansPage() {
  const url = origin + "/planes";
  const app = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Capella Ops",
    "@id": origin + "/#software",
    publisher: { "@id": origin + "/#organization", "@type": "Organization", name: "Capella Ops" },
    featureList: catalog.plans.flatMap(plan => plan.features),
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    inLanguage: "es",
    description: "Inventario y compras para negocios, con punto de venta, CRM y proyectos según el plan.",
    url,
    offers: catalog.plans.flatMap(plan => [
      { period: "Mensual", price: plan.monthlyPrice, duration: 1 },
      { period: "Anual", price: annualTotal(plan.monthlyPrice), duration: 12 }
    ].map(({ period, price, duration }) => ({
      "@id": url + "#" + plan.code + "-" + period.toLowerCase(),
      "@type": "Offer",
      name: plan.name + " " + period,
      description: plan.summary,
      price: price.toFixed(2),
      priceCurrency: catalog.currency,
      url: url + "?periodo=" + period.toLowerCase(),
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: price.toFixed(2),
        priceCurrency: catalog.currency,
        billingDuration: { "@type": "QuantitativeValue", value: duration, unitCode: "MON" },
        valueAddedTaxIncluded: true
      }
    })))
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(app).replace(/</g, "\\u003c") }} />
    <PricingSection />
  </>;
}
