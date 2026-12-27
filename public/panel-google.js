(() => {
  "use strict";
  const byId = id => document.getElementById(id);
  if (!byId("google-report")) return;
  const events = ["page_view", "template_download", "generate_lead", "sign_up",
    "diagnostic_started", "diagnostic_completed", "tool_started", "tool_completed",
    "comparison_view", "product_click", "demo_started", "whatsapp_click",
    "register_click", "plans_click", "contact_click", "demo_click"];
  const origin = "https://www.capellaops.com";
  const count = n => Number(n).toLocaleString("es-MX");
  let token, expiry, pending;
  function disconnect() {
    token = null;
    clearTimeout(expiry);
    pending?.abort();
    location.reload();
  }

  async function query(url, body, signal) {
    const res = await fetch(url, {
      method: "POST", credentials: "omit", redirect: "error", cache: "no-store", signal,
      headers: {Authorization: "Bearer " + token, "Content-Type": "application/json"},
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error(String(res.status));
    return (await res.json()).rows || [];
  }

  function report() {
    pending?.abort();
    pending = new AbortController();
    const {signal} = pending;
    const {from:startDate, to:endDate, qa} = byId("google-report").dataset;
    const rows = new Map(Array.from(document.querySelectorAll(".unified tbody tr"),
      tr => [tr.dataset.page, tr.cells]));
    const paths = [...rows.keys()];
    const dates = {startDate, endDate};
    const filter = (fieldName, value, matchType = "EXACT") => ({filter:{fieldName,
      ...Array.isArray(value) ? {inListFilter:{values:value, caseSensitive:true}} :
        {stringFilter:{matchType, value}}
    }});
    function source(id, name, request, render) {
      const state = byId(id);
      state.textContent = name + " · Consultando…";
      request.then(data => {
        if (signal.aborted) return;
        const n = render(data);
        state.textContent = name + (n ? " · Con datos en " + n + " de " + paths.length + " páginas" :
          " · Sin datos para este periodo y filtro");
      }).catch(error => {
        if (signal.aborted) return;
        const message = {"401":"Acceso vencido. Vuelve a conectar.",
          "403":"Revisa el permiso de lectura de tu cuenta.",
          "429":"Cuota agotada. Intenta más tarde."};
        state.textContent = name + " · " + (message[error.message] || "No se pudo consultar. Vuelve a conectar.");
      });
    }
    byId("google-status").textContent = "Acceso de lectura temporal · " + startDate + " a " + endDate;
    byId("google-end").hidden = false;
    byId("google-connect").textContent = "Volver a conectar";
    byId("weekly-load").disabled = false;
    byId("weekly-state").textContent = "Listo para consultar las dos semanas.";
    const expressions = [filter("hostName","www.capellaops.com"),filter("streamId","16633527141"),
      filter("pagePath",paths), filter("eventName",events)];
    if (qa !== "1") {
      for (const prefix of ["qa_", "qa-"]) {
        expressions.push({notExpression:filter("sessionCampaignName",prefix,"BEGINS_WITH")});
      }
    }
    source("ga-state","GA4",query("https://analyticsdata.googleapis.com/v1beta/properties/571711826:runReport", {
      dateRanges:[dates], dimensions:[{name:"pagePath"},{name:"eventName"}],
      metrics:[{name:"eventCount"}], dimensionFilter:{andGroup:{expressions}}, limit:"1000"
    },signal), data => {
      const totals = [0,0,0,0,0], metrics = new Map();
      for (const row of data) {
        const [path,event] = row.dimensionValues.map(d=>d.value);
        if (!rows.has(path) || !events.includes(event)) continue;
        const values = metrics.get(path) || [0,0,0,0,0];
        const i = event === "generate_lead" ? 3 : event === "sign_up" ? 4 : Math.min(events.indexOf(event),2);
        const value = Number(row.metricValues[0].value);
        values[i] += value;
        totals[i] += value;
        metrics.set(path,values);
      }
      for (const [path,values] of metrics) {
        values.forEach((n,i)=>rows.get(path)[i+1].textContent=count(n));
      }
      if (metrics.size) ["Vistas GA4","Descargas","Interacciones","Demos","Altas"].forEach((name,i)=>{
        const card = document.createElement("div");
        const value = document.createElement("strong");
        value.textContent = count(totals[i]);
        card.append(name,value);
        byId("ga-summary").append(card);
      });
      return metrics.size;
    });
    const expression = "^https://www[.]capellaops[.]com(" +
      paths.map(p=>p.replace(/[.*+?^$()|[\]\\]/g,"\\$&")).join("|") + ")$";
    source("sc-state","Search Console",query("https://www.googleapis.com/webmasters/v3/sites/sc-domain%3Acapellaops.com/searchAnalytics/query", {
      ...dates, type:"web", dimensions:["page"], rowLimit:31, dataState:"all",
      dimensionFilterGroups:[{filters:[{dimension:"page",operator:"includingRegex",expression}]}]
    },signal), data => {
      let n = 0;
      for (const {keys,impressions,clicks,ctr,position} of data) {
        const cells = keys[0].startsWith(origin+"/") && rows.get(keys[0].slice(origin.length));
        if (!cells) continue;
        [count(impressions),count(clicks),(ctr*100).toFixed(2)+"%",position.toFixed(1)]
          .forEach((v,i)=>cells[i+6].textContent=v);
        n++;
      }
      if (!byId("server-search").querySelector("table")) byId("server-search").hidden = true;
      return n;
    });
  }

  async function weekly() {
    const button = byId("weekly-load"), state = byId("weekly-state");
    button.disabled = true;
    byId("weekly-data").hidden = true;
    state.textContent = "Consultando posiciones…";
    const targets = JSON.parse(byId("weekly").dataset.targets);
    const focus = "software de inventarios para pymes en mexico";
    const terms = Object.values(targets).flat().concat(focus);
    const normalized = term => term.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
    const today = new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Los_Angeles"}).format(new Date());
    const ago = days => new Date(Date.parse(today)-days*86400000).toISOString().slice(0,10);
    const paths = Array.from(document.querySelectorAll('select[name="pagina"] option'),o=>o.value).filter(Boolean);
    const pattern = list => "(?i)^("+list.map(normalized).join("|")
      .replaceAll("a","[aá]").replaceAll("e","[eé]").replaceAll("i","[ií]").replaceAll("o","[oó]").replaceAll("u","[uú]")+")$";
    const filters = [
      {dimension:"country",operator:"equals",expression:"mex"},
      {dimension:"page",operator:"includingRegex",expression:"^https://www[.]capellaops[.]com("+paths.join("|")+")$"},
      {dimension:"query",operator:"includingRegex",expression:""}
    ];
    const signal = pending.signal;
    const load = async end => {
      const result = new Map();
      // Split the query list to keep each RE2 expression below Google's limit.
      const groups = [];
      for (let i=0; i<terms.length; i+=35) groups.push(terms.slice(i,i+35));
      for (const group of groups) {
        const rows = await query("https://www.googleapis.com/webmasters/v3/sites/sc-domain%3Acapellaops.com/searchAnalytics/query",{
          startDate:ago(end+6),endDate:ago(end),type:"web",dimensions:["query"],rowLimit:1000,
          dimensionFilterGroups:[{filters:[...filters.slice(0,2),{...filters[2],expression:pattern(group)}]}]
        },signal);
        for (const row of rows) {
          const key = normalized(row.keys[0]);
          const data = result.get(key) || {sum:0,impressions:0,clicks:0};
          data.sum += row.position * row.impressions;
          data.impressions += row.impressions;
          data.clicks += row.clicks;
          result.set(key,data);
        }
      }
      return result;
    };
    const position = r=>r?.impressions ? (r.sum/r.impressions).toFixed(1) : "—";
    try {
      const [current,previous] = await Promise.all([load(4),load(11)]);
      if (signal.aborted) return;
      const table = byId("weekly-data").querySelector("tbody");
      table.replaceChildren();
      for (const [path,list] of Object.entries(targets)) for (const term of list) {
        const row = current.get(normalized(term)), prior = previous.get(normalized(term));
        const rank = row?.impressions ? row.sum/row.impressions : null;
        const group = !rank ? 5 : rank<=3 ? 1 : rank<=10 ? 2 : rank<=20 ? 3 : 4;

        const tr = table.insertRow();
        tr.dataset.group = String(group);
        tr.dataset.topic = path;
        const cell = tr.insertCell();
        const small = document.createElement("small");
        small.textContent = path;
        cell.append(term,small);
        for (const value of [position(row),position(prior),row?.impressions ?? "—",row?.clicks ?? "—"])
          tr.insertCell().textContent = value;
      }
      const select = byId("weekly-filter");
      const topic = byId("weekly-topic");
      const update = () => {
        const totals = [0,0,0,0,0];
        for (const row of table.rows) {
          const included = !topic.value || row.dataset.topic === topic.value;
          if (included) totals[Number(row.dataset.group)-1]++;
          row.hidden = !included || (select.value!=="0" && row.dataset.group!==select.value);
        }
        byId("weekly-focus").hidden = Boolean(topic.value);
        byId("weekly-totals").textContent = totals.map((n,i)=>select.options[i+1].text+" · "+n).join("   /   ");
      };
      select.onchange = topic.onchange = update;
      update();
      byId("weekly-focus").textContent = "Consulta adicional «Software de inventarios para pymes en México» · Posición "+
        position(current.get(focus))+" · Anterior "+position(previous.get(focus));
      state.textContent = ago(10)+" a "+ago(4)+" frente a "+ago(17)+" a "+ago(11);
      byId("weekly-data").hidden = false;
    } catch {
      state.textContent = "No se pudieron cargar las semanas. Revisa el acceso a Search Console y vuelve a intentar.";
    } finally {
      button.disabled = false;
    }
  }

  // Refresh the MFA-protected report on filter changes, keeping Google access in memory.
  async function refresh(url) {
    pending?.abort();
    pending = new AbortController();
    const {signal} = pending;
    byId("google-status").textContent = "Actualizando informe…";
    try {
      const res = await fetch(url,{cache:"no-store",signal,redirect:"error"});
      const doc = new DOMParser().parseFromString(await res.text(),"text/html");
      if (signal.aborted) return;
      if (!res.ok || !doc.querySelector("#google-report")) return location.assign(url);
      doc.querySelectorAll("script").forEach(el=>el.remove());
      document.querySelector("main").replaceWith(doc.querySelector("main"));
      history.replaceState(null,"",url);
      byId("google-connect").disabled = false;
      report();
    } catch {
      if (!signal.aborted) location.assign(url);
    }
  }
  document.addEventListener("submit", e=>{
    if (!token || !e.target.matches("form.filters")) return;
    e.preventDefault();
    refresh("/metricas?"+new URLSearchParams(new FormData(e.target)));
  });
  document.addEventListener("click", e=>{
    const link = e.target.closest(".filters a,a.period");
    if (token && link && link.origin === location.origin && link.pathname === "/metricas") {
      e.preventDefault();
      refresh(link.href);
    }
    if (e.target.id === "weekly-load" && token) weekly();
    if (e.target.id === "google-end") disconnect();
    if (e.target.id === "google-connect") client.requestAccessToken();
  });
  let client;
  const script = document.createElement("script");
  script.src = "https://accounts.google.com/gsi/client";
  function failed() {
    byId("google-status").textContent = "No se completó la conexión. Revisa los permisos y las ventanas emergentes.";
  }
  script.onerror = failed;
  script.onload = () => {
    client = google.accounts.oauth2.initTokenClient({
      client_id:"480748242052-0vibmn001jr004aiu47je5cf7tfm638i.apps.googleusercontent.com",
      scope:"https://www.googleapis.com/auth/analytics.readonly https://www.googleapis.com/auth/webmasters.readonly",
      include_granted_scopes:false,
      error_callback:failed,
      callback:res=>{
        if (!res.access_token || res.error) return failed();
        token = res.access_token;
        clearTimeout(expiry);
        expiry = setTimeout(disconnect,Number(res.expires_in)*1000);
        refresh(location.href);
      }
    });
    byId("google-connect").disabled = false;
  };
  document.head.append(script);
})();
