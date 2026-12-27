import { allowed, campaign, isTestCampaign } from "./campaign";
import { publicRoutes, type WebClick } from "./public-pages";

const id = "G-T2263SP0C7";
const origin = "https://www.capellaops.com";
export const preference = "capella.ga4.v1";
type AnalyticsWindow = Window & { dataLayer?: unknown[]; "ga-disable-G-T2263SP0C7"?: boolean };
let initialized = false;
let lastPage = "";

export function publicBrowser() {
  return typeof window !== "undefined" && window.location.origin === origin && allowed();
}

export function choice() {
  try { return localStorage.getItem(preference); } catch { return null; }
}

// gtag.js reads each command as an Arguments object.
function command(...args: unknown[]) {
  const target = window as AnalyticsWindow;
  target.dataLayer ??= [];
  // eslint-disable-next-line prefer-rest-params
  if (args.length) target.dataLayer.push(arguments);
}

function context(path: string) {
  const ref = document.referrer;
  const google = /^https:\/\/(www\.)?google\.(com|com\.mx|es)\//i.test(ref);
  return {
    page_location: origin + path,
    page_referrer: lastPage ? origin + lastPage : google ? "https://www.google.com/" : "",
    page_title: document.title
  };
}

export function pageView(path: string) {
  if (!publicBrowser() || !publicRoutes.includes(path) || choice() !== "yes" || path === lastPage) return;
  const source = campaign();
  const [mediumSource,medium,name] = source.split("/");
  const params = {
    ...context(path),
    ...(source === "-" ? {} : { campaign_source:mediumSource, campaign_medium:medium, campaign_name:name }),
    ...(isTestCampaign(source) ? { debug_mode:true } : {})
  };
  if (initialized && (window as AnalyticsWindow)["ga-disable-G-T2263SP0C7"]) {
    (window as AnalyticsWindow)["ga-disable-G-T2263SP0C7"] = false;
    command("consent","update",{analytics_storage:"granted"});
  }
  if (!initialized) {
    initialized = true;
    (window as AnalyticsWindow)["ga-disable-G-T2263SP0C7"] = false;
    command("consent","default",{ analytics_storage:"granted", ad_storage:"denied", ad_user_data:"denied", ad_personalization:"denied" });
    command("set",{
      ...params, send_page_view:false, cookie_domain:"none", cookie_prefix:"capella",
      cookie_flags:"SameSite=Lax;Secure", allow_google_signals:false, allow_ad_personalization_signals:false
    });
    command("js",new Date());
    command("config",id,{
      ...params, send_page_view:false, cookie_domain:"none", cookie_prefix:"capella",
      cookie_flags:"SameSite=Lax;Secure", allow_google_signals:false, allow_ad_personalization_signals:false
    });
    const script = document.createElement("script");
    script.async = true;
    script.referrerPolicy = "no-referrer";
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
    document.head.appendChild(script);
  }
  command("event","page_view",{...params,send_to:id});
  lastPage = path;
}

export function trackAnalytics(event: WebClick | "register_click" | "generate_lead",path:string) {
  if (!initialized || !publicBrowser() || choice() !== "yes" || !publicRoutes.includes(path)) return;
  command("event",event,{send_to:id,page_location:origin+path,page_title:document.title});
}

export function disableAnalytics() {
  (window as AnalyticsWindow)["ga-disable-G-T2263SP0C7"] = true;
  if (initialized) command("consent","update",{analytics_storage:"denied"});
  lastPage = "";
  for (const pair of document.cookie.split(";")) {
    const key = pair.trim().split("=")[0];
    if (/^capella_+ga(?:_|$)/.test(key)) document.cookie = key+"=; Max-Age=0; Path=/; Secure; SameSite=Lax";
  }
}
