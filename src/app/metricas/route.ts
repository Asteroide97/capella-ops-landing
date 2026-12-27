import { NextRequest, NextResponse } from "next/server";
import { Secret } from "otpauth";
import QRCode from "qrcode";
import { account, activation, authenticator, lifetime, login, logout, valid } from "@/lib/web-admin";
import { readHistory, parseHistory, saveHistory } from "@/lib/search-history";
import { searchReport } from "@/lib/search-console";
import { filters, report } from "@/lib/web-report";
import { dashboard, documentHTML, entry } from "./view";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
const session = "__Host-web-session";
const setup = "__Host-web-setup";
const cookie = { httpOnly: true, secure: true, sameSite: "strict", path: "/" } as const;
const headers = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "Referrer-Policy": "same-origin",
  "X-Content-Type-Options": "nosniff",
  "Content-Security-Policy": "default-src 'none'; style-src 'self'; img-src data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"
};
function html(body: string, status = 200, active = false) {
  const privateHeaders: Record<string,string> = active && status === 200 ? {
    "Content-Security-Policy": headers["Content-Security-Policy"] +
      "; script-src 'self' https://accounts.google.com/gsi/client; frame-src https://accounts.google.com/gsi/; connect-src 'self' https://accounts.google.com/gsi/ https://analyticsdata.googleapis.com https://www.googleapis.com; style-src-elem 'self' https://accounts.google.com/gsi/style",
    "Cross-Origin-Opener-Policy": "same-origin-allow-popups"
  } : {};
  return new NextResponse(documentHTML(body, active), {
    status, headers: { ...headers, ...privateHeaders, "Content-Type": "text/html; charset=utf-8" }
  });
}
function redirect(token: string) {
  const response = new NextResponse(null, { status: 303, headers: { ...headers, Location: "/metricas" } });
  response.cookies.set(session, token, { ...cookie, maxAge: token ? lifetime : 0 });
  response.cookies.set(setup, "", { ...cookie, maxAge: 0 });
  return response;
}
function failure() {
  return html('<section><h1>Servicio no disponible</h1><p>No se pudo completar la operación. Inténtalo de nuevo.</p><a href="/metricas">Volver al panel</a></section>', 503);
}
export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const token = req.cookies.get(session)?.value;
  try {
    if (!process.env.WEB_ADMIN_ACTIVATION_SHA256 || !token || !valid(await account(), token)) return html(entry(params.has("activar") ? "activar" : ""));
    const f = filters(params);
    if (!f) return html('<section><h1>Revisa los filtros</h1><p>Elige una página válida y hasta 31 días sin fechas futuras.</p><a href="/metricas">Restablecer</a></section>', 400, true);
    const [web, search, history] = await Promise.all([report(f), searchReport(f), readHistory()]);
    return html(dashboard(f, web, search, history), 200, true);
  } catch { return failure(); }
}

async function enroll(secret: string, message = "") {
  const qr = await QRCode.toDataURL(authenticator(secret).toString(), { width: 312, margin: 3 });
  return html(entry("alta", message, qr), message ? 400 : 200);
}

// Bound expensive password checks on each function instance.
const attempts = new Map<string, number[]>();
function limited(req: NextRequest) {
  const ip = req.headers.get("x-vercel-forwarded-for") || "local";
  const now = Date.now();
  const recent = (attempts.get(ip) ?? []).filter(t => now - t < 60000);
  if (recent.length >= 8) return true;
  if (attempts.size >= 2000) attempts.delete(attempts.keys().next().value!);
  attempts.set(ip, [...recent, now]);
  return false;
}

export async function POST(req: NextRequest) {
  if (!process.env.WEB_ADMIN_ACTIVATION_SHA256 || req.headers.get("origin") !== "https://www.capellaops.com" ||
      req.headers.get("content-type")?.split(";")[0] !== "application/x-www-form-urlencoded" ||
      Number(req.headers.get("content-length")) > 4096) return html(entry(), 403);
  try {
    const form = new URLSearchParams(await req.text());
    const action = form.get("accion");
    if (action === "historico") {
      const token = req.cookies.get(session)?.value;
      if (!token || !valid(await account(), token)) return html(entry(),403);
      const history = parseHistory(Object.fromEntries(form));
      if (!history) return html('<section><h1>Revisa la captura</h1><p>Comprueba fechas, impresiones, clics y posición.</p><a href="/metricas">Volver al panel</a></section>',400,true);
      await saveHistory(history);
      return new NextResponse(null,{status:303,headers:{...headers,Location:"/metricas#historico"}});
    }
    if (action === "salir") {
      const token = req.cookies.get(session)?.value;
      if (token) await logout(token);
      return redirect("");
    }
    if (limited(req)) return html(entry("", "Espera un minuto antes de volver a intentar."), 429);
    if (action === "activar") {
      const key = form.get("clave")?.trim() || "";
      if (!activation(key) || await account()) return html(entry("activar", "Clave inválida o ya utilizada."), 403);
      const secret = new Secret({ size: 20 }).base32;
      const response = await enroll(secret);
      response.cookies.set(setup, key + "." + secret, { ...cookie, maxAge: 600 });
      return response;
    }
    const [key, secret] = (req.cookies.get(setup)?.value || "").split(".");
    const initial = action === "alta";
    if (initial && (!activation(key) || !/^[A-Z2-7]{32}$/.test(secret)))
      return html(entry("activar", "Reinicia la activación."), 403);
    if (!initial && action !== "entrar") return html(entry(), 400);
    const token = await login(form.get("password") || "", form.get("otp") || "", initial ? { key, secret } : undefined);
    if (token) return redirect(token);
    if (initial) return enroll(secret, "Revisa la contraseña y el código. Si ya activaste el acceso, inicia sesión.");
    return html(entry("", "Revisa la contraseña y usa un código nuevo del autenticador."), 401);
  } catch { return failure(); }
}
