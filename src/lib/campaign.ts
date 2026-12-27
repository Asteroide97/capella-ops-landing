export { pages } from "./public-pages";

export function allowed() {
  return navigator.doNotTrack !== "1" &&
    !("globalPrivacyControl" in navigator && navigator.globalPrivacyControl === true);
}

export function campaignKey(value: string | null) {
  return value && /^(google|bing|facebook|instagram|meta|linkedin|whatsapp|newsletter|chatgpt|g2|capterra|comparasoftware|canaco)\/(cpc|paid_social|social|email|referral|organic)\/[a-z][a-z0-9_-]{0,39}$/.test(value) ? value : "-";
}

export function isTestCampaign(source: string) {
  return /^qa[-_]/.test(source.split("/")[2] ?? "");
}

// qa_ stays local to the website. qa- tests the entire acquisition funnel.
export function websiteOnlyTest(source: string) {
  return source.split("/")[2]?.startsWith("qa_") ?? false;
}

export function campaign() {
  if (!allowed()) return "-";
  const params = new URLSearchParams(window.location.search);
  const fields = ["utm_source", "utm_medium", "utm_campaign"];
  const paid = ["gclid","gbraid","wbraid","dclid","gad_source"].some(key => params.has(key));
  const tagged = fields.some(key => params.has(key)) || paid;
  const value = campaignKey(fields.map(key => params.get(key) ?? "").join("/").toLowerCase());
  try {
    if (tagged) sessionStorage.setItem("capella_campaign", value);
    else if (typeof document !== "undefined" && document.referrer &&
      /^https:\/\/(www\.)?google\.(com|com\.mx|es)\//i.test(document.referrer) &&
      sessionStorage.getItem("capella_campaign") === null) {
      sessionStorage.setItem("capella_campaign", "google/organic/busqueda");
    }
    return campaignKey(sessionStorage.getItem("capella_campaign"));
  } catch {
    return value;
  }
}
