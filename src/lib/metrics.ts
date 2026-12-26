import { put } from "@vercel/blob";
import { collectorPages, isWebClick, type WebClick } from "./public-pages";
import catalog from "./commercial.json";

import { campaignKey, isTestCampaign, pages } from "./campaign";
export { pages };

export async function metric(event: "view" | "register_click" | "demo_accepted" | WebClick, path: string,
                             plan = "", period = "", campaign = "-") {
  if (!pages.includes(path)) return;
  const code = catalog.plans.find(p => p.name === plan)?.code ?? "-";
  const cycle = period === "Mensual" ? "mensual" : period === "Anual" ? "anual" : "-";
  const id = crypto.randomUUID();
  const timestamp = new Date().toISOString();
  const source = campaignKey(campaign);
  if (isWebClick(event)) {
    console.info(["capella_web", timestamp, event, path, source].join("|"));
  } else {
    console.info(["capella_r11", id, timestamp, event, path, code, cycle].join("|"));
    if (source !== "-") console.info(["capella_campaign", id, source].join("|"));
  }

  const record = { id, timestamp, event, path, campaign: source };
  const storage = event === "demo_accepted" ? undefined : storeEvent(record);
  // Test visits and website-only clicks never leave the website.
  if (collectorPages.includes(path) && !isWebClick(event) && !isTestCampaign(source)) {
    await forward(id, event, path, code, cycle, source);
  }
  return storage;
}

async function storeEvent(record: { id: string; timestamp: string; event: string; path: string; campaign: string }) {
  const { timestamp, path, event, id, campaign } = record;
  const filename = timestamp.slice(0, 10) + path + "-" + event + "-" + id + ".json";
  try {
    await put(filename, JSON.stringify(record), {
      access: "private", contentType: "application/json", addRandomSuffix: false,
      abortSignal: AbortSignal.timeout(5000)
    });
    return true;
  } catch {
    console.warn(["capella_storage_unavailable", id, event, path, campaign].join("|"));
    return false;
  }
}

async function forward(id: string, event: string, path: string, code: string, cycle: string, source: string) {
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
