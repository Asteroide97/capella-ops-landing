import { Diagnostic } from "@/components/sections/diagnostic";
import { GuideLinks, Questions } from "@/components/sections/guides";
import { pageMetadata, identity } from "@/lib/seo";

import { CTASection } from "@/components/sections/cta-section";
import { Hero } from "@/components/sections/hero";
import { ProblemSection } from "@/components/sections/problem-section";
import { SolutionSection } from "@/components/sections/solution-section";

export const metadata = {
  verification: { other: { "msvalidate.01": "7932A1C01B07588119D476506E62EED0" } },
  ...pageMetadata(
    "/",
    "Software de inventario y punto de venta en México",
    "Gestiona compras, inventario y ventas en mostrador para tu negocio en México. Compara planes por almacenes y usuarios y prueba Capella Ops gratis durante 15 días."
  )
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(identity) }} />
      <Hero />
      <Diagnostic />
      <ProblemSection />
      <SolutionSection />
      <GuideLinks />
      <Questions />
      <CTASection />
    </>
  );
}
