import { isWebClick } from "@/lib/public-pages";
import { campaignKey } from "@/lib/campaign";
import { metric, pages } from "@/lib/metrics";

export async function POST(request: Request) {
  if (request.headers.get("origin") !== "https://www.capellaops.com") {
    return new Response(null, { status: 403 });
  }
  const query = new URL(request.url).searchParams;
  const path = query.get("path") ?? "";
  const event = query.get("event");
  if (!pages.includes(path) || (event !== "view" && event !== "register_click" && !isWebClick(event))) {
    return new Response(null, { status: 400 });
  }
  if (request.headers.get("dnt") !== "1" && request.headers.get("sec-gpc") !== "1") {
    const campaign = campaignKey(query.get("campaign"));
    // Keep website-only interactions out of the external collector’s event contract.
    if (isWebClick(event)) console.info(["capella_web", new Date().toISOString(), event, path, campaign].join("|"));
    else await metric(event, path, "", "", campaign);
  }
  return new Response(null, { status: 204 });
}
