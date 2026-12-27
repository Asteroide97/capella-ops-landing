import { get, list } from "@vercel/blob";
import { campaignKey, isTestCampaign } from "./campaign";
import { pages as routes, publicRoutes, isWebClick, engagement, type Engagement } from "./public-pages";

export { routes };
const day = 86400000;
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const date = (s: string) => /^\d{4}-\d\d-\d\d$/.test(s) && Number.isFinite(Date.parse(s)) && iso(Date.parse(s)) === s;

export function filters(params: URLSearchParams, now = Date.now()) {
  const start = params.get("desde") || iso(now - 6 * day);
  const end = params.get("hasta") || iso(now);
  const page = params.get("pagina") || "";
  const qa = params.get("qa") === "1";
  if (!date(start) || !date(end) || start > end || end > iso(now) ||
      Date.parse(end) - Date.parse(start) >= 31 * day || (page && !publicRoutes.includes(page))) return null;
  const days = [];
  for (let d = Date.parse(start); d <= Date.parse(end); d += day) days.push(iso(d));
  return { start, end, page, qa, days };
}
export type Filters = NonNullable<ReturnType<typeof filters>>;
const counts = () => ({ views: 0, clicks: 0 });
export type Counts = ReturnType<typeof counts>;

export async function report(f: Filters) {
  const total = counts();
  let demos = 0, organicDemos = 0;
  const pages = new Map(routes.filter(p => !f.page || p === f.page).map(p => [p, counts()]));
  const days = new Map(f.days.map(d => [d, counts()]));
  const campaigns = new Map<string, Counts>();
  const interactions = Object.fromEntries(Object.keys(engagement).map(k => [k,0])) as Record<Engagement,number>;
  const actions = { demo_click: 0, plans_click: 0, contact_click: 0, register_click: 0 };
  const seen = new Set<string>();
  let excluded = 0;
  async function read(key: string) {
    const response = await get(key, { access: "private" });
    if (response?.statusCode !== 200) throw new Error("Missing event");
    const { timestamp, id, event, path, campaign } = await new Response(response.stream).json();
    const d = timestamp.slice(0, 10);
    if (!pages.has(path) || !days.has(d) || seen.has(id) ||
        key !== d + path + "-" + event + "-" + id + ".json" ||
        !(event === "demo_accepted" || event === "view" || event === "register_click" || isWebClick(event))) return;
    seen.add(id);
    const source = campaignKey(typeof campaign === "string" ? campaign : null);
    if (!f.qa && isTestCampaign(source)) { excluded++; return; }
    if (event === "demo_accepted") {
      demos++;
      if (source.startsWith("google/organic/")) organicDemos++;
      return;
    }
    if (Object.hasOwn(engagement,event)) {
      interactions[event as Engagement]++;
      return;
    }
    const row = campaigns.get(source) ?? counts();
    campaigns.set(source, row);
    for (const item of [total, pages.get(path)!, days.get(d)!, row]) {
      if (event === "view") item.views++;
      else item.clicks++;
    }
    if (isWebClick(event) || event === "register_click") actions[event as keyof typeof actions]++;
  }
  // Only list calendar prefixes. Do not read any other folder in this store.
  for (const prefix of new Set(f.days.map(d => d.slice(0, 7) + "-"))) {
    let cursor: string | undefined;
    do {
      const batch = await list({ prefix, cursor, limit: 1000 });
      const keys = batch.blobs.map(b => b.pathname).filter(k => days.has(k.slice(0, 10)) &&
        k.endsWith(".json") && [...pages.keys()].some(p => k.startsWith(p + "-", 10) &&
          /^[a-z_]+-[a-f0-9-]{36}\.json$/.test(k.slice(11 + p.length))));
      for (let i = 0; i < keys.length; i += 12) await Promise.all(keys.slice(i, i + 12).map(read));
      cursor = batch.hasMore ? batch.cursor : undefined;
    } while (cursor);
  }
  return { demos, organicDemos, total, pages, days, campaigns, actions, interactions, excluded };
}
