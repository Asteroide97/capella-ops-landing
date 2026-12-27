import { learningPaths } from "./learning";
import { company } from "./company";
import type { Metadata } from "next";

export const origin = "https://www.capellaops.com";

export function pageMetadata(path: string, heading: string, description: string): Metadata {
  const title = heading + " | Capella Ops";
  const images = [{ url: origin + "/opengraph-image" + (path === "/" || learningPaths.includes(path) ? "" : path + ".png"), width: 1200, height: 630, alt: title }];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    robots: { index: true, follow: true, "max-image-preview": "large" },
    openGraph: {
      title, description, images, url: path, siteName: "Capella Ops", locale: "es_MX", type: "website"
    },
    twitter: { card: "summary_large_image", title, description, images }
  };
}

export const identity = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": origin + "/#organization",
      name: "Capella Ops",
      url: origin,
      legalName: company.legalName,
      email: company.sales,
      address: { "@type": "PostalAddress", addressLocality: "Monterrey", addressRegion: "Nuevo León", addressCountry: "MX" },
      contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: company.support, availableLanguage: "es" },
      logo: origin + "/icon.svg"
    },
    {
      "@type": "WebSite",
      "@id": origin + "/#website",
      name: "Capella Ops",
      url: origin,
      inLanguage: "es",
      publisher: { "@id": origin + "/#organization" }
    }
  ]
};
