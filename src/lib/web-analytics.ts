import { allowed, campaign, campaignKey, isTestCampaign } from "./campaign";
import { publicRoutes, type WebClick } from "./public-pages";

const id = "G-T2263SP0C7";
const origin = "https://www.capellaops.com";
// Ask again before extending an old opt-in to verified company registrations.
export const preference = "capella.ga4.v2";
const prefix = "capella.signup.";
const lifetime = 60 * 60 * 1000;
type AnalyticsWindow = Window & { dataLayer?: unknown[]; "ga-disable-G-T2263SP0C7"?: boolean };
let initialized = false;
let lastPage = "";

export function publicBrowser() {
  return typeof window !== "undefined" && window.location.origin === origin && allowed();
}

export function choice() {
  try {
    return localStorage.getItem(preference) ??
      (localStorage.getItem("capella.ga4.v1") === "no" ? "no" : null);
  } catch { return null; }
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
  const params = parameters(path, campaign());
  initialize(params);
  command("event","page_view",{...params,send_to:id});
  lastPage = path;
}

function parameters(path:string, source:string) {
  const [mediumSource,medium,name] = source.split("/");
  return {
    ...context(path),
    ...(source === "-" ? {} : { campaign_source:mediumSource, campaign_medium:medium, campaign_name:name }),
    ...(isTestCampaign(source) ? { debug_mode:true } : {})
  };
}

function initialize(params: ReturnType<typeof parameters>) {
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
}

export function trackAnalytics(event: WebClick | "register_click" | "generate_lead",path:string) {
  if (!initialized || !publicBrowser() || choice() !== "yes" || !publicRoutes.includes(path)) return;
  command("event",event,{...parameters(path,campaign()),send_to:id});
}

function clearReferences(all: boolean) {
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (!key?.startsWith(prefix)) continue;
      if (all || Number(localStorage.getItem(key)?.split("|")[0]) <= Date.now()) {
        localStorage.removeItem(key);
      }
    }
  } catch { /* Blocked storage must not interrupt registration. */ }
}

export function registrationFragment(path:string, value:string) {
  if (!allowed()) return "";
  const source = campaignKey(value);
  const fields = source === "-" ? [] : ["campaign=" + source];
  if (publicBrowser() && choice() === "yes" && publicRoutes.includes(path) && navigator.locks) {
    try {
      clearReferences(false);
      const ref = crypto.randomUUID();
      localStorage.setItem(prefix + ref, [Date.now() + lifetime, path, source].join("|"));
      fields.push("ref=" + ref);
    } catch { /* Internal attribution remains independent of optional analytics. */ }
  }
  return fields.length ? "#" + fields.join("&") : "";
}

// Runs only in the dedicated www frame. Never accept page or campaign data from the portal.
export async function verifiedSignup(ref:unknown) {
  if (typeof ref !== "string" || !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(ref) ||
      !publicBrowser() || !navigator.locks) return;
  const key = prefix + ref;
  try {
    await navigator.locks.request(key, () => {
      const entry = localStorage.getItem(key);
      if (!entry) return;
      // Consume before dispatch, including on repeated messages from different tabs.
      localStorage.removeItem(key);
      const [expiry, path, source, extra] = entry.split("|");
      const remaining = Number(expiry) - Date.now();
      if (!publicBrowser() || choice() !== "yes" || !(remaining > 0 && remaining <= lifetime) ||
          extra !== undefined || !publicRoutes.includes(path) || campaignKey(source) !== source) return;
      const params = { ...parameters(path,source), page_title:"Registro de empresa", page_referrer:"" };
      initialize(params);
      command("event","sign_up",{...params, send_to:id, method:"email"});
    });
  } catch { /* Storage unavailable or analytics blocked. Never retry the business action. */ }
}

export function disableAnalytics() {
  clearReferences(true);
  (window as AnalyticsWindow)["ga-disable-G-T2263SP0C7"] = true;
  if (initialized) command("consent","update",{analytics_storage:"denied"});
  lastPage = "";
  for (const pair of document.cookie.split(";")) {
    const key = pair.trim().split("=")[0];
    if (/^capella_+ga(?:_|$)/.test(key)) document.cookie = key+"=; Max-Age=0; Path=/; Secure; SameSite=Lax";
  }
}
