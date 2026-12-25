import type { Metadata } from "next";
import { PricingSection } from "@/components/sections/pricing-section";

import catalog from "@/lib/commercial.json";
import { annualTotal } from "@/lib/pricing";

export const metadata: Metadata = {
  alternates: { canonical: "/planes" },
  title: "Planes y precios en USD",
  description: "Compara los planes Básico, Pro y Total de Capella Ops por precio, usuarios, almacenes y funciones incluidas."
};


export default function PlansPage() {
  const url = "https://www.capellaops.com/planes";
  const app = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Capella Ops",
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
