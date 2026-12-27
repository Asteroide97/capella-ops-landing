import { legalLinks } from "./site";
import { learningPaths } from "./learning";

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
  ...learningPaths,
  ...guideSlugs.map(slug => "/" + slug),
  ...infoLinks.map(link => link.href)
];

export const publicRoutes = [...pages, ...legalLinks.map(link => link.href)];

export const engagement = {
  tool_started: "Herramientas iniciadas", tool_completed: "Resultados calculados",
  diagnostic_started: "Diagnósticos iniciados", diagnostic_completed: "Diagnósticos terminados",
  template_download: "Clics de descarga", comparison_view: "Comparativas abiertas",
  product_click: "Clics a producto", demo_started: "Formularios iniciados", whatsapp_click: "Clics a WhatsApp"
};
export type Engagement = keyof typeof engagement;
export const webClicks = [...Object.keys(engagement) as Engagement[], "demo_click", "contact_click", "plans_click"] as const;
export type WebClick = typeof webClicks[number];
export function isWebClick(event: string | null): event is WebClick {
  return webClicks.some(value => event === value);
}
