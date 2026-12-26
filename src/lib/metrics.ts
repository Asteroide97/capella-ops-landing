import catalog from "./commercial.json";

import { campaignKey, pages } from "./campaign";
export { pages };

export async function metric(event: "view" | "register_click" | "demo_accepted", path: string,
                             plan = "", period = "", campaign = "-") {
  if (!pages.includes(path)) return;
  const code = catalog.plans.find(p => p.name === plan)?.code ?? "-";
  const cycle = period === "Mensual" ? "mensual" : period === "Anual" ? "anual" : "-";
  const id = crypto.randomUUID();
  console.info(["capella_r11", id, new Date().toISOString(), event, path, code, cycle].join("|"));
  // Retain attribution in web logs even when a downstream collector lacks a new route.
  const source = campaignKey(campaign);
  if (source !== "-") console.info(["capella_campaign", id, source].join("|"));
  const api = process.env.CAPELLA_METRICS_API;
  const key = process.env.CAPELLA_METRICS_KEY;
  if (!api?.startsWith("https://") || !key || key.length < 32) return;
  const body = JSON.stringify({id, event, path, plan: code, period: cycle, campaign: source});
  let delivery = "network";
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(api + "/commercial/events", {
        method: "POST", headers: {"Content-Type": "application/json", Authorization: "Bearer " + key},
        body, redirect: "error", signal: AbortSignal.timeout(1500), cache: "no-store"
      });
      if (response.status === 204) return;
      delivery = "http_" + response.status;
      if (response.status < 500) break;
    } catch {
      delivery = "network";
      // Reuse the same id on retry. A collection outage must never resend a demo.
    }
  }
  // Record the original route and sanitized campaign together for recovery by ID.
  console.warn(["capella_metrics_unavailable", id, delivery, event, path, source].join("|"));
}
