import type { MetadataRoute } from "next";
import { publicRoutes } from "@/lib/public-pages";
import { origin } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return publicRoutes.map(path => ({
    url: path === "/" ? origin : origin + path
  }));
}
