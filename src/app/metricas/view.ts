import targets from "@/lib/seo-targets.json";
import { publicRoutes, engagement, type Engagement } from "@/lib/public-pages";
import type { HistoryRow } from "@/lib/search-history";
import type { SearchReport } from "@/lib/search-console";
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

export function dashboard(f: Filters, r: Awaited<ReturnType<typeof report>>, search?: SearchReport, history?: HistoryRow | null) {
  const max = Math.max(1, ...[...r.days.values()].flatMap(d => [d.views, d.clicks]));
  const campaignCount = r.campaigns.size - Number(r.campaigns.has("-"));
  const options = publicRoutes.map(p => `<option value="${p}" ${p === f.page ? "selected" : ""}>${label(p)}</option>`).join("");
  const bars = [...r.days].map(([d, c]) => {
    const text = `${d} · ${c.views} visitas · ${c.clicks} clics`;
    return `<div title="${text}"><svg role="img" aria-label="${text}" viewBox="0 0 60 120" preserveAspectRatio="none">
    ${[c.views, c.clicks].map((value, i) => {
      const height = value * 112 / max;
      return `<rect x="${i ? 32 : 6}" width="22" rx="3" y="${120 - height}" height="${height}" />`;
    }).join("")}</svg><small>${d.slice(8)}/${d.slice(5,7)}</small></div>`;
  }).join("");
  return `<div class="tag">Sitio público · www.capellaops.com</div><h1>Actividad web</h1>
<form class="filters" method="get"><label>Desde<input type="date" name="desde" value="${f.start}" required></label>
<label>Hasta<input type="date" name="hasta" value="${f.end}" required></label>
<label>Página<select name="pagina"><option value="">Todas las páginas (${publicRoutes.length})</option>${options}</select></label>
<label class="check"><input type="checkbox" name="qa" value="1" ${f.qa ? "checked" : ""}> Incluir pruebas</label>
<button>Aplicar filtros</button><a href="/metricas">Restablecer</a></form>
<section id="google-report" data-from="${f.start}" data-to="${f.end}" data-qa="${Number(f.qa)}">
<div class="tag">Google Analytics 4 · Search Console</div>
<h2>De la búsqueda al alta de empresa</h2>
<p id="google-status" role="status">Conecta tu cuenta de Google para consultar ambas fuentes en modo lectura. El acceso dura solo durante esta sesión y no se guarda.</p>
<button disabled id="google-connect" type="button">Conectar con Google</button>
<button id="google-end" type="button" hidden>Desconectar</button>
<p id="ga-state" role="status"></p><p id="sc-state" role="status"></p>
<div class="history-grid" id="ga-summary"></div>
<div class="search-table" tabindex="0" role="region" aria-label="Resultados por página">
<table class="unified"><thead><tr><th>Página</th><th>Vistas GA4</th><th>Descargas</th><th>Interacciones</th><th>Demos</th><th>Altas</th><th>Impresiones</th><th>Clics Google</th><th>CTR</th><th>Posición</th></tr></thead>
<tbody>${publicRoutes.filter(p=>!f.page || p===f.page).map(p=>{
  const row=search?.state==="ready" ? search.urls.find(v=>v.keys?.[0]==="https://www.capellaops.com"+p) : undefined;
  return `<tr data-page="${p}"><td>${label(p)}<small>${p}</small></td><td>—</td><td>—</td><td>—</td><td>—</td><td>—</td>${row?
    `<td>${number(row.impressions)}</td><td>${number(row.clicks)}</td><td>${(row.ctr*100).toFixed(2)}%</td><td>${row.position.toFixed(1)}</td>`:
    "<td>—</td>".repeat(4)}</tr>`;
}).join("")}</tbody></table></div>
<details><summary>Cómo interpretar las cifras</summary>
<p>GA4 cuenta vistas con consentimiento, clics de descarga, acciones en herramientas y enlaces, y demos aceptadas en /demo. Las altas verificadas se asignan a la página donde comenzó el registro con consentimiento. Las descargas y conversiones no se suman a las interacciones. Una raya indica que no hay datos disponibles. La medición de las dos páginas legales comienza con esta versión.</p>
<p>GA4 usa la hora de Monterrey. Search Console usa la del Pacífico y puede omitir filas. La opción de pruebas filtra campañas qa_ y qa- en GA4 y en la web. Los informes recientes pueden estar incompletos.</p></details>
</section>
<section id="weekly" data-targets="${escape(JSON.stringify(targets))}">
<div class="tag">México · Búsqueda web · www.capellaops.com</div>
<h2>Posición semanal de ${Object.values(targets).flat().length} búsquedas</h2>
<p>Compara dos periodos de siete días hasta cuatro días atrás, en hora del Pacífico. Este informe usa todas las páginas públicas y es independiente de los filtros superiores.</p>
<button type="button" disabled id="weekly-load">Consultar semanas en Search Console</button>
<p role="status" id="weekly-state">Conecta Google para consultar las posiciones.</p>
<div id="weekly-data" hidden>
<p id="weekly-focus"></p><p id="weekly-totals"></p>
<label>Grupo de búsquedas<select id="weekly-topic"><option value="">Todos los temas</option><option value="/gestion-de-proyectos">Gestión de proyectos (${targets["/gestion-de-proyectos"].length})</option></select></label>
<label>Filtrar por posición<select id="weekly-filter">${["Todas","1 a 3","Más de 3 a 10","Más de 10 a 20","Más de 20","Sin datos"].map((t,i)=>`<option value="${i}">${t}</option>`).join("")}</select></label>
<div class="search-table" tabindex="0" role="region" aria-label="Posición por consulta"><table><thead><tr><th>Consulta y página objetivo</th><th>Posición</th><th>Anterior</th><th>Impresiones</th><th>Clics</th></tr></thead><tbody></tbody></table></div>
<p>La posición corresponde al mejor resultado del sitio en promedio. La página objetivo es la que queremos posicionar. Google puede ocultar consultas de poco volumen. Una raya indica que faltan datos.</p>
</div></section>
<script defer src="/panel-google.js"></script>
<h2>Medición propia · UTC</h2>
${f.page && !routes.includes(f.page) ? "<section>Esta página legal solo se mide en Google con las condiciones indicadas arriba.</section>" : `<div class="stats">${[["Visitas",r.total.views],["Clics",r.total.clicks],["Campañas", campaignCount]].map(([name,n]) =>
    `<section><span>${name}</span><b>${number(Number(n))}</b></section>`).join("")}</div>
<section><h2>Solicitudes de demo aceptadas</h2>
<p>${r.demos} en total, ${r.organicDemos} atribuidas a Google orgánico. Se cuentan en /demo desde el inicio de esta medición. La atribución por campaña o referencia del navegador es aproximada.</p></section>

${!r.total.views && !r.total.clicks && !r.demos && !Object.values(r.interactions).some(Boolean) ? "<p>Sin actividad para estos filtros.</p>" : ""}
${r.excluded ? `<p>${r.excluded} eventos de prueba excluidos. Activa «Incluir pruebas» para consultarlos.</p>` : ""}
<section><div class="legend"><h2>Actividad diaria</h2><span>Visitas</span><span>Clics</span></div>
<div class="chart">${bars}</div>
<details><summary>Ver cifras por día</summary><table><thead><tr><th>Fecha UTC</th><th>Visitas</th><th>Clics</th></tr></thead>
<tbody>${[...r.days].map(([d,c])=>`<tr><td>${d}</td><td>${c.views}</td><td>${c.clicks}</td></tr>`).join("")}</tbody></table></details></section>
<div class="split">${table(r.pages)}<div><section><h2>Clics por destino</h2>
${Object.entries({Demo:r.actions.demo_click,Planes:r.actions.plans_click,Contacto:r.actions.contact_click,Registro:r.actions.register_click}).map(([name,n]) =>
    `<div class="action"><span>${name}</span><b>${n}</b><meter aria-label="${name}" value="${n}" max="${r.total.clicks || 1}"></meter></div>`).join("")}
</section>${table(r.campaigns,true)}</div></div>
<section><h2>Uso de herramientas y conversiones</h2>
${Object.entries(engagement).map(([key,label])=>`<div class="action"><span>${label}</span><b>${number(r.interactions[key as Engagement])}</b></div>`).join("")}
<div class="action"><span>Demos confirmadas</span><b>${number(r.demos)}</b></div>
<p>Los resultados cuentan el primer cambio válido por ejercicio. Las descargas cuentan pulsaciones, no archivos guardados. Estas interacciones se separan de los clics comerciales.</p></section>
<p>Las visitas cuentan vistas de página. Los clics indican intención. Las fechas incluyen ambos extremos y admiten hasta 31 días por consulta.</p>`}
<div id="server-search">${organicTable(f,search)}</div>
${historyPanel(history)}`;
}

function organicTable(f:Filters,s?:SearchReport) {
  const title = "<h2>Google Search Console</h2>";
  if (!s || s.state !== "ready") return "<section>"+title+"<p>"+
    (s?.state==="unavailable"?(s.reason==="Permission"?"Google denegó el acceso a la propiedad https://www.capellaops.com/. Revisa los permisos de Search Console.":s.reason==="Identity"?"Google no autorizó la cuenta de servicio.":s.reason==="Federation"?"Google no reconoció la identidad de producción de Vercel.":"No se pudo consultar Google. Vuelve a intentar."):"Conexión de solo lectura pendiente de configurar.")+"</p></section>";
  const rows = (label:string,data:[string,typeof s.current[number] | undefined][]) =>
    `<div class="search-table" tabindex="0"><table><thead><tr><th>${label}</th><th>Impresiones</th><th>Clics</th><th>CTR</th><th>Posición</th></tr></thead>
    <tbody>${data.map(([name,row])=>`<tr><td>${escape(name)}</td>${row?
      `<td>${number(row.impressions)}</td><td>${number(row.clicks)}</td><td>${(row.ctr*100).toFixed(2)}%</td><td>${row.position.toFixed(1)}</td>`:
      '<td colspan="4">Sin datos disponibles</td>'}</tr>`).join("")||'<tr><td colspan="5">Sin datos disponibles</td></tr>'}</tbody></table></div>`;
  return `<section>${title}<p>Búsqueda web · https://www.capellaops.com/ · ${f.page || "31 URL públicas"} · hora del Pacífico. Los días recientes pueden estar incompletos. Los datos agrupados por página pueden diferir del total del dominio.</p>
    ${[7,28].map(n=>`<a class="period" href="?desde=${new Date(Date.parse(f.end)-(n-1)*86400000).toISOString().slice(0,10)}&amp;hasta=${f.end}&amp;pagina=${encodeURIComponent(f.page)}&amp;qa=${Number(f.qa)}">Comparar ${n} días</a>`).join("")}
    ${rows("Periodo",[[f.start+" a "+f.end,s.current[0]],[s.previous.startDate+" a "+s.previous.endDate,s.prior[0]]])}
    <details><summary>Consultas principales</summary>${rows("Consulta",s.queries.map(r=>[r.keys?.[0]??"",r]))}</details>
    <details><summary>Resultados por página</summary>${rows("Página",s.urls.map(r=>[r.keys?.[0]?.replace("https://www.capellaops.com","")??"",r]))}</details>
    </section>`;
}

function historyPanel(h?: HistoryRow | null) {
  return `<section id="historico"><h2>Search Console · Captura histórica</h2>
  <p>Búsqueda web de las URL públicas de www.capellaops.com. Esta captura manual tiene fechas fijas y es independiente de los filtros y de la consulta en vivo.</p>
  ${h ? `<p><strong>${h.start} a ${h.end}</strong> · Hora del Pacífico</p>
    <dl class="history-grid">
      <div><dt>Impresiones</dt><dd>${number(h.impressions)}</dd></div>
      <div><dt>Clics</dt><dd>${number(h.clicks)}</dd></div>
      <div><dt>CTR</dt><dd>${(100*h.clicks/h.impressions).toFixed(2)}%</dd></div>
      <div><dt>Posición media</dt><dd>${h.position.toFixed(1)}</dd></div>
    </dl>` : '<p>Sin captura disponible.</p>'}
  <details><summary>${h?"Actualizar":"Guardar"} captura histórica</summary>
    <p>Usa el informe de rendimiento de las 31 URL de la web. Al guardar se reemplaza la captura anterior.</p>
    <form method="post" class="history-grid">
      <label>Fecha inicial<input type="date" name="start" required></label>
      <label>Fecha final<input type="date" name="end" required></label>
      <label>Impresiones<input type="number" min="1" name="impressions" required></label>
      <label>Clics<input type="number" min="0" name="clicks" required></label>
      <label>Posición media<input type="number" min="1" step="any" name="position" required></label>
      <button name="accion" value="historico">Guardar captura</button>
    </form>
  </details></section>`;
}
