import { routes, type Counts, type Filters, type report } from "@/lib/web-report";

const escape = (s: string) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
const names: Record<string, string> = {
  "/": "Inicio", "/modulos": "Módulos", "/software-para-ferreterias": "Software para ferreterías",
  "/gestion-de-compras": "Gestión de compras", "/gestion-de-proyectos": "Gestión de proyectos",
  "/crm-para-pymes": "CRM para pymes"
};
const label = (p: string) => names[p] ?? p.slice(1, 2).toUpperCase() + p.slice(2).replaceAll("-", " ");
const number = (n: number) => n.toLocaleString("es-MX");

export function documentHTML(body: string, active = false) {
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Métricas web · Capella Ops</title><link rel="stylesheet" href="/metricas.css"></head>
<body><header><div><strong><i aria-hidden="true">✳</i> Capella Ops</strong><span>Analítica web</span>
${active ? '<form method="post"><button class="light" name="accion" value="salir">Cerrar sesión</button></form>' : '<small>Acceso privado</small>'}
</div></header><main>${body}</main></body></html>`;
}

export function entry(mode = "", message = "", qr = "") {
  const setup = mode === "alta", first = mode === "activar";
  return `<section class="login"><div class="tag">Capella Ops · Métricas web</div>
<h1>${first ? "Activar acceso" : setup ? "Configurar MFA" : "Iniciar sesión"}</h1>
${message ? '<p role="alert">' + escape(message) + '</p>' : ""}
<form method="post" action="/metricas">
${first ? '<p>Usa la clave de activación de este sitio para vincular tu autenticador.</p><label>Clave de activación<input type="password" required name="clave" autocomplete="off" maxlength="64"></label>' :
`${setup ? '<p>Escanea el QR con tu app autenticadora. Crea una contraseña de al menos 14 caracteres y confirma el primer código.</p><img width="208" height="208" alt="QR para vincular el autenticador" src="' + qr + '">' : ""}
<label>Contraseña<input type="password" name="password" minlength="14" maxlength="128" autocomplete="${setup ? "new" : "current"}-password" required></label>
<label>Código del autenticador<input name="otp" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code" placeholder="000000" required></label>`}
<button name="accion" value="${first ? "activar" : setup ? "alta" : "entrar"}">${first ? "Continuar" : setup ? "Activar y entrar" : "Entrar al panel"}</button>
</form><a href="${mode ? "/metricas" : "/metricas?activar=1"}">${mode ? "Volver al inicio de sesión" : "Activar por primera vez"}</a></section>`;
}

function table(rows: Map<string, Counts>, campaign = false) {
  const entries = [...rows].sort(([,a],[,b]) => b.views - a.views || b.clicks - a.clicks);
  return `<section><h2>${campaign ? "Campañas" : "Páginas"}</h2><table><thead><tr>
<th>${campaign ? "Campaña · Fuente / medio" : "Página"}</th><th>Visitas</th><th>Clics</th></tr></thead>
<tbody>${entries.map(([name, row]) => {
    const [source, medium, key] = escape(name).split("/");
    const text = campaign ? (name === "-" ? "Sin campaña" : key + "<small>" + source + " / " + medium + "</small>") :
      label(name) + "<small>" + name + "</small>";
    return `<tr><td>${text}</td><td>${number(row.views)}</td><td>${number(row.clicks)}</td></tr>`;
  }).join("") || '<tr><td colspan="3">Sin actividad en este periodo.</td></tr>'}</tbody></table></section>`;
}

export function dashboard(f: Filters, r: Awaited<ReturnType<typeof report>>) {
  const max = Math.max(1, ...[...r.days.values()].flatMap(d => [d.views, d.clicks]));
  const campaignCount = r.campaigns.size - Number(r.campaigns.has("-"));
  const options = routes.map(p => `<option value="${p}" ${p === f.page ? "selected" : ""}>${label(p)}</option>`).join("");
  const bars = [...r.days].map(([d, c]) => {
    const text = `${d} · ${c.views} visitas · ${c.clicks} clics`;
    return `<div title="${text}"><svg role="img" aria-label="${text}" viewBox="0 0 60 120" preserveAspectRatio="none">
    ${[c.views, c.clicks].map((value, i) => {
      const height = value * 112 / max;
      return `<rect x="${i ? 32 : 6}" width="22" rx="3" y="${120 - height}" height="${height}" />`;
    }).join("")}</svg><small>${d.slice(8)}/${d.slice(5,7)}</small></div>`;
  }).join("");
  return `<div class="tag">Sitio público · www.capellaops.com</div><h1>Actividad web</h1>
<form class="filters" method="get"><label>Desde · UTC<input type="date" name="desde" value="${f.start}" required></label>
<label>Hasta · UTC<input type="date" name="hasta" value="${f.end}" required></label>
<label>Página<select name="pagina"><option value="">Todas las páginas (${routes.length})</option>${options}</select></label>
<label class="check"><input type="checkbox" name="qa" value="1" ${f.qa ? "checked" : ""}> Incluir pruebas</label>
<button>Aplicar filtros</button><a href="/metricas">Restablecer</a></form>
<div class="stats">${[["Visitas",r.total.views],["Clics",r.total.clicks],["Campañas", campaignCount]].map(([name,n]) =>
    `<section><span>${name}</span><b>${number(Number(n))}</b></section>`).join("")}</div>
${!r.total.views && !r.total.clicks ? "<p>Sin actividad para estos filtros.</p>" : ""}
${r.excluded ? `<p>${r.excluded} eventos de prueba excluidos. Activa «Incluir pruebas» para consultarlos.</p>` : ""}
<section><div class="legend"><h2>Actividad diaria</h2><span>Visitas</span><span>Clics</span></div>
<div class="chart">${bars}</div>
<details><summary>Ver cifras por día</summary><table><thead><tr><th>Fecha UTC</th><th>Visitas</th><th>Clics</th></tr></thead>
<tbody>${[...r.days].map(([d,c])=>`<tr><td>${d}</td><td>${c.views}</td><td>${c.clicks}</td></tr>`).join("")}</tbody></table></details></section>
<div class="split">${table(r.pages)}<div><section><h2>Clics por destino</h2>
${Object.entries({Demo:r.actions.demo_click,Planes:r.actions.plans_click,Contacto:r.actions.contact_click,Registro:r.actions.register_click}).map(([name,n]) =>
    `<div class="action"><span>${name}</span><b>${n}</b><meter aria-label="${name}" value="${n}" max="${r.total.clicks || 1}"></meter></div>`).join("")}
</section>${table(r.campaigns,true)}</div></div>
<p>Las visitas cuentan vistas de página. Los clics indican intención. Las fechas incluyen ambos extremos y admiten hasta 31 días por consulta.</p>`;
}
