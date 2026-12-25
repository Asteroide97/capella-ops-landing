import catalog from "./commercial.json";

export const pages = ["/", "/planes", "/producto", "/modulos", "/demo", "/distribuidores"];

export function metric(event: "view" | "register_click" | "demo_accepted", path: string, plan = "", period = "") {
  if (!pages.includes(path)) return;
  const code = catalog.plans.find(p => p.name === plan)?.code ?? "-";
  const cycle = period === "Mensual" ? "mensual" : period === "Anual" ? "anual" : "-";
  // Only fixed catalog values, UTC time and a one-use event ID. Never log request or lead fields.
  try {
    console.info(["capella_r11", crypto.randomUUID(), new Date().toISOString(), event, path, code, cycle].join("|"));
  } catch {
    // Metrics cannot change the result of a demo submission.
  }
}
