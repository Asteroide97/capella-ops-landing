import { guides } from "@/lib/guides";
import { origin } from "@/lib/seo";
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "",
    ...guides.map(guide => "/" + guide.slug),
    "/producto",
    "/modulos",
    "/planes",
    "/demo",
    "/distribuidores",
    "/politica-de-privacidad",
    "/terminos-de-servicio"
  ];

  return routes.map(route => ({ url: origin + route }));
}
