import type { MetadataRoute } from "next";
import { pages } from "@/lib/public-pages";
import { legalLinks } from "@/lib/site";
import { origin } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return [...pages, ...legalLinks.map(link => link.href)].map(path => ({
    url: path === "/" ? origin : origin + path
  }));
}
