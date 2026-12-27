(() => {
  "use strict";
  const byId = id => document.getElementById(id);
  if (!byId("google-report")) return;
  const events = ["page_view", "template_download", "generate_lead",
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
    const expressions = [filter("hostName","www.capellaops.com"),filter("streamId","16633527141"),
      filter("pagePath",paths), filter("eventName",events)];
    if (qa !== "1") expressions.push({notExpression:filter("sessionCampaignName","qa_","BEGINS_WITH")});
    source("ga-state","GA4",query("https://analyticsdata.googleapis.com/v1beta/properties/571711826:runReport", {
      dateRanges:[dates], dimensions:[{name:"pagePath"},{name:"eventName"}],
      metrics:[{name:"eventCount"}], dimensionFilter:{andGroup:{expressions}}, limit:"1000"
    },signal), data => {
      const totals = [0,0,0,0], metrics = new Map();
      for (const row of data) {
        const [path,event] = row.dimensionValues.map(d=>d.value);
        if (!rows.has(path) || !events.includes(event)) continue;
        const values = metrics.get(path) || [0,0,0,0];
        const i = event === "generate_lead" ? 3 : Math.min(events.indexOf(event),2);
        const value = Number(row.metricValues[0].value);
        values[i] += value;
        totals[i] += value;
        metrics.set(path,values);
      }
      for (const [path,values] of metrics) {
        values.forEach((n,i)=>rows.get(path)[i+1].textContent=count(n));
      }
      if (metrics.size) ["Vistas GA4","Descargas","Interacciones","Conversiones"].forEach((name,i)=>{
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
          .forEach((v,i)=>cells[i+5].textContent=v);
        n++;
      }
      if (!byId("server-search").querySelector("table")) byId("server-search").hidden = true;
      return n;
    });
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
