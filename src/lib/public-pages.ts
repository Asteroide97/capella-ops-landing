export const guideSlugs = [
  "software-de-inventario",
  "punto-de-venta",
  "control-de-almacenes",
  "sistema-de-inventario-y-ventas",
  "kardex-de-inventario",
  "software-para-ferreterias",
  "software-para-tiendas",
  "gestion-de-compras",
  "crm-para-pymes",
  "gestion-de-proyectos"
] as const;

export type GuideSlug = typeof guideSlugs[number];

export const infoLinks = [
  { href: "/nosotros", label: "Nosotros" },
  { href: "/contacto", label: "Contacto" },
  { href: "/ayuda", label: "Ayuda" },
  { href: "/preguntas-frecuentes", label: "Preguntas frecuentes" }
];

export const collectorPages = ["/", "/planes", "/producto", "/modulos", "/demo", "/distribuidores"];

export const pages = [
  ...collectorPages,
  ...guideSlugs.map(slug => "/" + slug),
  ...infoLinks.map(link => link.href)
];

export const webClicks = ["demo_click", "contact_click", "plans_click"] as const;
export type WebClick = typeof webClicks[number];
export function isWebClick(event: string | null): event is WebClick {
  return webClicks.some(value => event === value);
}
