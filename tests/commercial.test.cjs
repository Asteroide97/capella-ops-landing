// Run with node --test tests/commercial.test.cjs. No credentials or network required.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { compileFunction } = require("node:vm");
const ts = require("typescript");
const React = require("react");
const { renderToStaticMarkup: render } = require("react-dom/server");
const catalog = require("../src/lib/commercial.json");

const root = path.join(__dirname, "../src");
const messages = [];
let mailError = null;
class MailStub {
  emails = {
    async send(message) {
      if (mailError) return { error: mailError };
      messages.push(message);
      return { error: null };
    }
  };
}

const env = {
  RESEND_API_KEY: "local-test",
  DEMO_LEADS_TO_EMAIL: "sales@example.invalid",
  DEMO_LEADS_FROM_EMAIL: "web@example.invalid"
};

// Load the actual TS/TSX, including Next's link and response components.
// Only the transport and the handler's environment are replaced.
const loaded = new Map();
const blob = { put: async () => {} };
function load(id, parent = root) {
  if (id === "@vercel/blob") return blob;
  if (id === "@vercel/oidc") return {getVercelOidcToken:async()=>"test-oidc"};
  if (id === "resend") return { Resend: MailStub };
  if (!id.startsWith("@/") && !id.startsWith(".")) return require(id);
  const base = id.startsWith("@/") ? path.join(root, id.slice(2)) : path.resolve(parent, id);
  if (base.endsWith(".json")) return require(base);
  if (loaded.has(base)) return loaded.get(base);
  const fileName = fs.existsSync(base + ".ts") ? base + ".ts" : base + ".tsx";
  const { outputText } = ts.transpileModule(fs.readFileSync(fileName, "utf8"), {
    fileName,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true,
    }
  });
  const moduleExports = {};
  compileFunction(outputText, ["exports", "require", "process"], { filename: fileName })(
    moduleExports, dep => load(dep, path.dirname(fileName)), { env }
  );
  loaded.set(base, moduleExports);
  return moduleExports;
}

const { PricingSection } = load("@/components/sections/pricing-section");
const DemoPage = load("@/app/demo/page").default;
const { POST } = load("@/app/api/demo/route");
const example = { nombre: "Demo QA", empresa: "Pruebas & Co", email: "qa@example.invalid" };
const post = data => POST(new Request("https://example.invalid/api/demo", {
  method: "POST", body: typeof data === "string" ? data : JSON.stringify(data)
}));
const demo = async query => render(await DemoPage({ searchParams: Promise.resolve(query) }));

if (process.env.CAPELLA_PORTAL) {
  test("La web y el registro del portal publican exactamente el mismo catálogo", () => {
    const file = path.resolve(process.env.CAPELLA_PORTAL, "frontend/src/commercial.json");
    assert.deepEqual(JSON.parse(fs.readFileSync(file, "utf8")), catalog);
  });
}

test("Comparación, condiciones y registro visibles desde Planes", () => {
  const html = render(React.createElement(PricingSection));
  assert.match(html, /15 días desde la verificación por correo electrónico/);
  assert.match(html, /USD con IVA incluido/);
  assert.match(html, /href="https:\/\/app\.capellaops\.com\/registro"/);
  assert.match(html, /href="#comparar"/);
  assert.match(html, /id="comparar"/);
  assert.doesNotMatch(html, /factur|timbrado|CFDI/i);
  assert.doesNotMatch(html, /ilimitad|Stripe|14 días/i);
  const rows = [...html.matchAll(/<tr\b[^>]*>(.*?)<\/tr>/gs)].map(m => m[1].replace(/<[^>]*>/g,""));
  assert.ok(rows.includes("Mensual$14.99$24.99$39.99"));
  assert.ok(rows.includes("Anual$152.90$254.90$407.90"));
  assert.deepEqual(rows.slice(-5), [
    "Inventario y kardexSíSíSí", "Compras y proveedoresSíSíSí", "Punto de venta y cajaNoSíSí",
    "CRM y cotizacionesNoNoSí", "Gestión de proyectosNoNoSí",
  ]);
});

for (const [code, name, monthly, year] of [
  ["basico", "Básico", "$14.99", "$152.90"], ["pro", "Pro", "$24.99", "$254.90"], ["total", "Total", "$39.99", "$407.90"],
]) {
  for (const [periodo, label, price, unit] of [
    ["mensual","Mensual",monthly,"mes"], ["anual","Anual",year,"año"],
  ]) {
    test(name + " " + label + " conserva selección e importe hasta el asesor", async () => {
      const html = render(React.createElement(PricingSection, { initialPeriod: periodo }));
      const card = html.split('aria-label="Plan ' + name + '"')[1].split("</article>")[0];
      assert.ok(card.includes(">" + price + "</strong>"));
      const href = card.match(/href="([^"]+)"/)[1].replaceAll("&amp;", "&");
      assert.equal(href, "/demo?plan=" + code + "&periodo=" + periodo);
      const query = Object.fromEntries(new URL(href, "https://example.invalid").searchParams);
      const form = await demo(query);
      assert.equal(form, await demo({ ...query }));
      assert.ok(form.includes('selected="">' + name + "</option>"));
      assert.ok(form.includes('selected="">' + label + "</option>"));
      const quote = price + " USD al " + unit + " con IVA incluido";
      assert.ok(form.includes("Plan " + name + " · " + quote));
      assert.match(form, /href="\/politica-de-privacidad"/);
      const before = messages.length;
      const result = await post({ ...example, telefono: "+52 (81) 1234-5678", plan: name, periodo: label });
      assert.equal(result.status, 200);
      assert.equal(messages.length, before + 1);
      const msg = messages.at(-1);
      assert.equal(msg.replyTo, example.email);
      assert.ok(msg.text.includes("Plan de interés: " + name));
      assert.ok(msg.text.includes("Periodo de pago: " + label));
      assert.ok(msg.text.includes(quote) && msg.html.includes(quote));
      assert.match(msg.html, /Pruebas &amp; Co/);
    });
  }
}

test("Selecciones ausentes, repetidas o desconocidas no generan precios", async () => {
  for (const params of [{}, { plan: ["total", "pro"], periodo: ["anual", "mensual"] },
    { plan: "inexistente", periodo: "trimestral" }]) {
    const form = await demo(params);
    assert.ok(form.includes('selected="">Aún no lo tengo definido'));
    assert.ok(form.includes('selected="">Por decidir'));
    assert.doesNotMatch(form, /USD al (año|mes)/);
  }
  assert.equal((await post({ ...example, mensaje: "a".repeat(1000) })).status, 200);
  assert.match(messages.at(-1).text, /Por definir con el asesor/);
});

test("Datos inválidos se rechazan antes del envío", async () => {
  const before = messages.length;
  const bad = [
    { nombre: "  " }, { nombre: "a".repeat(121) }, { empresa: "a".repeat(161) }, { empresa: "" },
    { email: "correo" }, { email: "a..b@example.invalid" }, { telefono: "abc" }, { telefono: "123" },
    { telefono: "1".repeat(16) }, { plan: "Otro" }, { plan: ["Pro"] }, { periodo: "Bimestral" },
    { periodo: {} }, { mensaje: "a".repeat(1001) },
  ];
  for (const change of bad) assert.equal((await post({ ...example, ...change })).status, 400);
  assert.equal((await post("no es JSON")).status, 400);
  assert.equal(messages.length, before);
});

test("Un fallo de correo o de configuración no confirma una solicitud", async () => {
  const before = messages.length;
  mailError = { message: "No disponible" };
  assert.equal((await post(example)).status, 500);
  mailError = null;
  env.RESEND_API_KEY = "";
  assert.equal((await post(example)).status, 500);
  env.RESEND_API_KEY = "local-test";
  assert.equal(messages.length, before);
});

test("500 combinaciones reproducibles de campos opcionales sin envío externo", async () => {
  let seed = 20261214;
  function pick(list) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return list[seed % list.length];
  }
  let accepted = 0;
  const before = messages.length;
  for (let i = 0; i < 500; i++) {
    const [plan, planOk] = pick([["Básico",1], ["Pro",1], ["Total",1], ["",1], ["Otro",0], [[],0], [null,0]]);
    const [periodo, periodOk] = pick([["",1], ["Anual",1], ["Mensual",1], ["Semanal",0], [22,0]]);
    const [telefono, telOk] = pick([["",1], ["+52 81 1234 5678",1], ["1234567",1], ["abc",0], ["123456",0]]);
    const [mensaje, msgOk] = pick([["",1], ["á".repeat(1000),1], ["Control de stock",1], ["a".repeat(1001),0], [{},0]]);
    const ok = planOk && periodOk && telOk && msgOk;
    const result = await post({ ...example, plan, periodo, telefono, mensaje });
    assert.equal(result.status, ok ? 200 : 400, "iteración " + i);
    if (ok) accepted++;
    assert.equal(messages.length - before, accepted);
  }
  assert.ok(accepted > 0 && accepted < 500);
});

if (process.env.CAPELLA_CHECK_BUILD === "1") {
  test("El HTML de producción incluye ambas tarifas en Planes y Módulos sin ejecutar JavaScript", () => {
    const readPage = route => fs.readFileSync(path.resolve(root, "../.next/server/app", route + ".html"), "utf8")
      .replace(/<(script|style)\b[^>]*>.*?<\/\1>/gsi, "").replace(/<[^>]*>/g, "").replace(/\s+/g," ");
    for (const route of ["planes", "modulos"]) {
      const body = readPage(route);
      assert.match(body, /Mensual\$14\.99\$24\.99\$39\.99Anual\$152\.90\$254\.90\$407\.90/);
      assert.match(body, /IVA incluido/);
      assert.doesNotMatch(body, /factur|timbrado|CFDI/i);
    }
    const terms = readPage("terminos-de-servicio");
    assert.match(terms, /15 días del plan elegido comienza al verificar el correo electrónico/);
    assert.match(terms, /Un asesor confirma el plan/);
    assert.match(readPage("index"), /Datos de ejemplo/);
    for (const route of ["index", "producto", "planes", "modulos", "distribuidores", "terminos-de-servicio", "politica-de-privacidad"]) {
      assert.doesNotMatch(readPage(route), /Stripe|14 días|cargos recurrentes|renovación automática|facturas ilimitadas|ventas ilimitadas/i);
    }
  });
}

test("La selección anual sobrevive al regreso y conserva el origen de campaña", t => {
  // Exercise the component handler with in-memory history. No browser or live site.
  let period = "mensual";
  let mount;
  const events = new EventTarget();
  const location = new URL("https://example.invalid/planes?utm_source=qa#comparar");
  const original = Object.getOwnPropertyDescriptor(global, "window");
  t.after(() => {
    if (original) Object.defineProperty(global, "window", original);
    else delete global.window;
  });
  global.window = Object.assign(events, {
    location,
    history: { replaceState(_state, _title, url) { location.href = url.href; } }
  });
  t.mock.method(React, "useState", () => [period, next => { period = next; }]);
  t.mock.method(React, "useEffect", setup => { mount = setup; });
  const periods = [];
  function walk(element) {
    React.Children.forEach(element, child => {
      if (!React.isValidElement(child)) return;
      if (child.type === "button") periods.push(child);
      else walk(child.props.children);
    });
  }
  walk(PricingSection({}));
  const cleanup = mount();
  assert.equal(periods.length, 2);
  periods.find(b => b.key === "anual").props.onClick();
  const annual = location.href;
  assert.equal(location.searchParams.get("periodo"), "anual");
  assert.equal(location.searchParams.get("utm_source"), "qa");
  assert.equal(location.hash, "#comparar");
  periods.find(b => b.key === "mensual").props.onClick();
  assert.equal(period, "mensual");
  location.href = annual;
  events.dispatchEvent(new Event("popstate"));
  assert.equal(period, "anual");
  cleanup();
  period = "mensual";
  const unmount = mount();
  assert.equal(period, "anual");
  unmount();
});

test("Las tarjetas y los campos de la demo pueden reducir su ancho en móvil", async () => {
  for (const initialPeriod of ["mensual", "anual"]) {
    const plans = render(React.createElement(PricingSection, {initialPeriod}));
    assert.match(plans, /grid-cols-1[^"]*lg:grid-cols-3/);
    assert.match(plans, /flex flex-wrap items-baseline/);
    assert.equal((plans.match(/<article [^>]*min-w-0/g) || []).length, 3);
    const form = await demo({plan: "total", periodo: initialPeriod});
    assert.match(form, /<form [^>]*grid-cols-1[^>]*sm:grid-cols-2/);
    assert.equal((form.match(/<(input|select) [^>]*w-full min-w-0/g) || []).length, 6);
  }
});

test("Las guías públicas coinciden con los planes y no anuncian servicios fiscales", () => {
  const guide = file => fs.readFileSync(path.resolve(root, "../public", file), "utf8").replaceAll("\r\n", "\n");
  const full = guide("llms-full.txt");
  const short = guide("llms.txt");
  assert.match(short, /https:\/\/www\.capellaops\.com\/llms-full\.txt/);
  for (const doc of [short, full]) {
    assert.doesNotMatch(doc, /factur|timbr|cfdi|ilimitad|automátic/i);
    assert.ok(doc.includes(catalog.trialDays + " días"));
    assert.ok(doc.includes("asesor"));
  }
  for (const plan of catalog.plans) {
    const section = full.split("### " + plan.name + "\n")[1].split("\n##")[0];
    const yearly = plan.monthlyPrice * 12 * (1 - catalog.annualDiscount / 100);
    assert.ok(section.includes("$" + plan.monthlyPrice + " USD al mes o $" + yearly.toFixed(2) + " USD al año"));
    assert.ok(section.includes(plan.users + " usuarios"));
    assert.ok(section.includes(plan.warehouses === null ? "varios almacenes" : plan.warehouses + " almac"));
    for (const feature of plan.features) assert.ok(section.includes(feature), feature);
  }
});

if (process.env.CAPELLA_CHECK_BUILD === "1") {
  test("Oferta sin facturas y navegación pública coherente en el HTML generado", async () => {
    const read = file => fs.readFileSync(path.resolve(root, "../.next/server/app", file), "utf8");
    const sitemap = read("sitemap.xml.body");
    const base = "https://www.capellaops.com";
    const routes = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([,url]) => {
      assert.equal(new URL(url).origin, base);
      return new URL(url).pathname;
    }));
    assert.equal(routes.size, 31);
    assert.ok(read("robots.txt.body").includes("Sitemap: " + base + "/sitemap.xml"));
    for (const route of routes) {
      const html = route === "/demo" ? await demo({}) : read((route.slice(1) || "index") + ".html");
      assert.doesNotMatch(html, /CFDI|timbrado|facturas\b|facturación electrónica|ventas ilimitadas|Stripe/i);
      if (!["/politica-de-privacidad", "/terminos-de-servicio"].includes(route)) {
        assert.doesNotMatch(html, /\bfactur[a-záéíóú]+/i);
      }
      for (const [,href] of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
        const link = new URL(href, base + route);
        if (link.origin !== base) continue;
        if (/^\/recursos\/[a-z-]+\.(csv|txt|xlsx)$/.test(link.pathname)) {
          assert.ok(fs.statSync(path.join(root, "../public",link.pathname)).size>0);
        } else assert.ok(routes.has(link.pathname), route + " -> " + href);
      }
    }
  });
}

test("La calculadora de distribuidores usa cada mensualidad y el número de clientes", t => {
  const { DistributorCalculator } = load("@/components/marketing/distributor-calculator");
  let plan = "Pro", count = 10;
  t.mock.method(React, "useState", init => typeof init === "number"
    ? [count, n => { count = n; }] : [plan, name => { plan = name; }]);
  t.mock.method(React, "useMemo", compute => compute());
  const controls = [];
  function walk(node) {
    React.Children.forEach(node, c => {
      if (!React.isValidElement(c)) return;
      if (["button","input"].includes(c.type)) controls.push(c);
      else walk(c.props.children);
    });
  }
  walk(DistributorCalculator());
  const slider = controls.find(c => c.type === "input");
  for (const p of catalog.plans) {
    controls.find(c => c.key === p.name).props.onClick();
    for (const value of [slider.props.min, 10, slider.props.max]) {
      slider.props.onChange({ target: {value: String(value)} });
      const text = render(DistributorCalculator()).replace(/<[^>]+>/g,"");
      const expected = new Intl.NumberFormat("en-US", {style:"currency", currency:"USD"}).format(p.monthlyPrice * Number(value) * 0.30);
      assert.ok(text.includes(expected) && text.includes(value + " clientes activos con plan " + p.name));
    }
  }
});

test("Los eventos públicos solo aceptan vistas y clics de rutas permitidas",async t=>{
 const { POST: receive } = load("@/app/api/metrics/route");
 const lines=[];
 t.mock.method(console,"info",s=>lines.push(s));
 const send=(event,route,origin="https://www.capellaops.com")=>receive(new Request(
   "https://www.capellaops.com/api/metrics?"+new URLSearchParams({event,path:route,extra:"private"}),{method:"POST",headers:{origin}}));
 assert.equal((await send("demo_accepted","/demo")).status,400);
 assert.equal((await send("view","/private")).status,400);
 assert.equal((await send("view","/demo","https://example.invalid")).status,403);
 assert.equal((await send("register_click","/planes")).status,204);
 assert.equal((await send("view","/")).status,204);
 assert.equal(lines.length,2);
 assert.ok(!lines.join("").includes("private"));
});
test("Solo una demo aceptada genera conversión y nunca contiene datos de contacto",async t=>{
 const lines=[];
 t.mock.method(console,"info",s=>lines.push(s));
 mailError={message:"test"};
 try {assert.equal((await post(example)).status,500);} finally {mailError=null;}
 assert.equal((await post({})).status,400);
 assert.equal(lines.length,0);
 assert.equal((await post({...example,plan:"Pro",periodo:"Anual"})).status,200);
 assert.equal(lines.length,1);
 assert.match(lines[0],/^capella_r11\|[a-f0-9-]{36}\|[\dT:.Z-]+\|demo_accepted\|\/demo\|pro\|anual$/);
});
if(process.env.CAPELLA_CHECK_BUILD==="1")test("HTML de producción conserva Bing, canonicals, precios USD y redirecciones",()=>{
 const dir=path.resolve(root,"../.next/server/app");
 const read=page=>fs.readFileSync(path.join(dir,page+".html"),"utf8");
 assert.match(read("index"),/<meta name="msvalidate.01" content="[A-F0-9]{32}"/);
 for(const name of ["index","planes","modulos","producto","distribuidores","politica-de-privacidad","terminos-de-servicio"]){
  const link=read(name).match(/<link rel="canonical" href="([^"]+)"/);
  assert.equal(new URL(link[1]).href,"https://www.capellaops.com/"+(name==="index"?"":name));
 }
 const app=JSON.parse(read("planes").match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
 assert.equal(app["@type"],"SoftwareApplication");
 assert.deepEqual(app.offers.map(o=>o.price),["14.99","152.90","24.99","254.90","39.99","407.90"]);
 app.offers.forEach((o,i)=>{
  assert.equal(o.priceCurrency,"USD");
  assert.equal(o.priceSpecification.price,o.price);
  assert.equal(o.priceSpecification.billingDuration.value,i%2?12:1);
  assert.ok(o.priceSpecification.valueAddedTaxIncluded);
 });
 const {redirects}=require("../.next/routes-manifest.json");
 for(const url of ["/home","/Home"])assert.ok(redirects.some(r=>new RegExp(r.regex).test(url)&&r.statusCode===308&&r.destination==="/"));
});

test("R12: la campaña se conserva en la pestaña y se respeta GPC", t => {
  const {campaign} = load("@/lib/campaign");
  const storage = new Map();
  const location = {search:"?utm_source=Google&utm_medium=cpc&utm_campaign=latam-01"};
  const saved = ["window","sessionStorage","navigator"].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]);
  t.after(()=>{for(const [k,v] of saved) if(v) Object.defineProperty(globalThis,k,v); else delete globalThis[k]});
  for(const [key,value] of Object.entries({window:{location},navigator:{},sessionStorage:{
    getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}}))
    Object.defineProperty(globalThis,key,{configurable:true,value});
  assert.equal(campaign(),"google/cpc/latam-01");
  location.search="";
  assert.equal(campaign(),"google/cpc/latam-01");
  navigator.globalPrivacyControl=true;
  assert.equal(campaign(),"-");
  navigator.globalPrivacyControl=false;
  location.search="?utm_source=google&utm_medium=cpc&utm_campaign=person@example.invalid";
  assert.equal(campaign(),"-");
});

test("R12: un reintento conserva el ID y un fallo no duplica el correo", async t=>{
  const calls=[];
  env.CAPELLA_METRICS_API="https://api.example.invalid";
  env.CAPELLA_METRICS_KEY="x".repeat(32);
  t.after(()=>{delete env.CAPELLA_METRICS_API; delete env.CAPELLA_METRICS_KEY});
  t.mock.method(globalThis,"fetch",async (url,options)=>{
    calls.push(JSON.parse(options.body));
    return new Response(null,{status:503});
  });
  t.mock.method(console,"warn",()=>{});
  const before=messages.length;
  assert.equal((await post(example)).status,200);
  assert.equal(messages.length,before+1);
  assert.equal(calls.length,2);
  assert.deepEqual(calls[0],calls[1]);
  assert.equal(calls[0].event,"demo_accepted");
  assert.equal(calls[0].campaign,"-");
  assert.ok(!JSON.stringify(calls).includes("@"));
});

test("Las guías son únicas, están relacionadas y aparecen en ambos archivos LLM", () => {
  const { guides } = load("@/lib/guides");
  const slugs = new Set(guides.map(g => g.slug));
  assert.equal(slugs.size, 10);
  assert.equal(slugs.size, guides.length);
  const docs = ["llms.txt", "llms-full.txt"].map(file =>
    fs.readFileSync(path.join(root, "../public", file), "utf8"));
  for (const guide of guides) {
    assert.ok(slugs.has(guide.related));
    assert.notEqual(guide.related, guide.slug);
    for (const doc of docs) assert.ok(doc.includes("https://www.capellaops.com/" + guide.slug + ")"));
  }
});

if (process.env.CAPELLA_CHECK_BUILD === "1") {
  test("Las guías se publican con metadatos propios y enlaces desde la portada", () => {
    const { guides } = load("@/lib/guides");
    const read = file => fs.readFileSync(path.resolve(root, "../.next/server/app", file), "utf8");
    const home = read("index.html");
    const sitemap = read("sitemap.xml.body");
    const graph = JSON.parse(home.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    assert.deepEqual(graph["@graph"].map(node => node["@type"]), ["Organization", "WebSite"]);
    const titles = new Set();
    for (const { slug, title } of guides) {
      const html = read(slug + ".html");
      const url = "https://www.capellaops.com/" + slug;
      assert.ok(sitemap.includes("<loc>" + url + "</loc>"));
      assert.ok(home.includes('href="/' + slug + '"'));
      assert.ok(html.includes('<link rel="canonical" href="' + url + '"'));
      assert.ok(html.includes('<meta property="og:url" content="' + url + '"'));
      assert.ok(html.includes('<meta property="og:title" content="' + title + ' | Capella Ops"'));
      assert.ok(html.includes("<title>" + title + " | Capella Ops</title>"));
      assert.equal(html.match(/<h1\b/g)?.length, 1);
      assert.doesNotMatch(html, /noindex/i);
      assert.ok(html.includes('property="og:image" content="https://www.capellaops.com/opengraph-image'));
      assert.ok(html.includes('name="twitter:image" content="https://www.capellaops.com/opengraph-image'));
      titles.add(title);
    }
    assert.equal(titles.size, guides.length);
  });
}

test("Las 23 rutas independientes conservan la campaña y admiten vistas y clics sin enviar datos de los ejercicios", async t => {
  const { POST: receive } = load("@/app/api/metrics/route");
  const { guides } = load("@/lib/guides");
  const { guideSlugs, webClicks, infoLinks, collectorPages } = load("@/lib/public-pages");
  assert.deepEqual(guideSlugs.slice().sort(), guides.map(g => g.slug).sort());
  const events = [], logs = [];
  env.CAPELLA_METRICS_API = "https://example.invalid";
  env.CAPELLA_METRICS_KEY = "x".repeat(32);
  t.after(() => { delete env.CAPELLA_METRICS_API; delete env.CAPELLA_METRICS_KEY; });
  t.mock.method(console, "info", value => logs.push(value));
  t.mock.method(globalThis, "fetch", async (_, options) => {
    events.push(JSON.parse(options.body));
    return new Response(null, { status: 204 });
  });
  async function send(path, event, headers = {}, campaign = "google/cpc/inventario") {
    const origin = "https://www.capellaops.com";
    const query = new URLSearchParams({ path, event, campaign, amount: "dato-privado" });
    return (await receive(new Request(origin + "/api/metrics?" + query, {
      method: "POST", headers: { origin, ...headers }
    }))).status;
  }
  const stored = [];
  t.mock.method(blob, "put", async (key, data, options) => {
    const row = JSON.parse(data);
    assert.equal(options.access, "private");
    assert.equal(key, row.timestamp.slice(0,10) + row.path + "-" + row.event + "-" + row.id + ".json");
    stored.push(row);
  });
  const webRoutes = [...guideSlugs.map(s=>"/"+s), ...infoLinks.map(i=>i.href), ...load("@/lib/learning").learningPaths];
  assert.equal(webRoutes.length,23);
  for (const route of webRoutes) {
    assert.equal(await send(route, "view"), 204);
    assert.equal(stored.at(-1).path, route);
    assert.equal(stored.at(-1).campaign, "google/cpc/inventario");
    for (const event of webClicks) {
      assert.equal(await send(route, event), 204);
      assert.ok(logs.at(-1).endsWith("|" + event + "|" + route + "|google/cpc/inventario"));
    }
  }
  assert.equal(stored.length, webRoutes.length*(webClicks.length+1));
  assert.equal(new Set(stored.map(row => row.id)).size, stored.length);
  for (const row of stored.filter(row => row.event === "view"))
    assert.ok(logs.includes("capella_campaign|" + row.id + "|google/cpc/inventario"));
  assert.equal(logs.length, webRoutes.length*(webClicks.length+2));
  for (const headers of [{ dnt: "1" }, { "sec-gpc": "1" }]) {
    for (const event of ["view", ...webClicks]) assert.equal(await send("/ayuda", event, headers), 204);
  }
  assert.equal(logs.length, webRoutes.length*(webClicks.length+2));
  assert.equal(stored.length, webRoutes.length*(webClicks.length+1));
  assert.equal(await send("/contacto", "contact_click", {}, "dato-privado"), 204);
  assert.equal(await send("/ayuda", "demo_accepted"), 400);
  assert.equal(await send("/ignorada", "plans_click"), 400);
  assert.equal(stored.at(-1).campaign, "-");
  assert.ok(!JSON.stringify([events, logs, stored]).includes("dato-privado"));

  assert.equal(events.length, 0);
  for (const route of collectorPages) assert.equal(await send(route, "view"), 204);
  assert.deepEqual(events.map(e => e.path), collectorPages);
  assert.deepEqual(stored.slice(-6).map(row => row.id), events.map(e => e.id));
  for (const route of collectorPages) {
    for (const event of ["view", "register_click", ...webClicks]) {
      assert.equal(await send(route, event, {}, "google/cpc/qa_panel"), 204);
      assert.equal(stored.at(-1).event, event);
      assert.equal(stored.at(-1).path, route);
    }
  }
  assert.equal(events.length, 6);
  blob.put.mock.mockImplementation(async () => { throw new Error("offline"); });
  assert.equal(await send("/ayuda", "register_click"), 503);
  assert.equal(await send("/planes", "view"), 503);
  assert.equal(events.length, 7);
});

test("Nueve calculadoras manejan saldos, importes, plazos y datos no válidos", () => {
  const { tools, calculate } = load("@/lib/guide-tools");
  const expected = {
    "software-de-inventario": "32 unidades", "punto-de-venta": "$6.50 USD",
    "control-de-almacenes": "0 unidades", "sistema-de-inventario-y-ventas": "0 unidades",
    "kardex-de-inventario": "43 unidades", "software-para-ferreterias": "132",
    "gestion-de-compras": "3 unidades", "crm-para-pymes": "$1,320.00 USD",
    "gestion-de-proyectos": "6 días"
  };
  assert.equal(Object.keys(tools).length, 9);
  for (const [slug, tool] of Object.entries(tools)) {
    const raw = tool.fields.map(f => String(f[1]));
    assert.equal(calculate(tool, raw).value, expected[slug]);
    for (const bad of ["", "NaN", "Infinity", "-1", "0.001", "1000000"]) {
      assert.equal(calculate(tool, [bad, ...raw.slice(1)]), null);
    }
  }
  const run = (slug, values) => calculate(tools[slug], values.map(String));
  assert.equal(run("punto-de-venta", [3, 0.1, 0.3, 0]).value, "$0.00 USD");
  assert.equal(run("punto-de-venta", [2, 3, 5, 0]).label, "Falta por cobrar");
  assert.equal(run("crm-para-pymes", [1, 101, 2, 50]), null);
  assert.equal(run("software-para-ferreterias", [1, 0, 3]), null);
  assert.equal(run("gestion-de-proyectos", [1, 2, 1, 4]).rows[2][1], "Día 4");
  assert.equal(run("punto-de-venta",[3,4,20,1]).rows.at(-1)[1],"$4.00 USD");
  assert.equal(run("sistema-de-inventario-y-ventas",[15,6,4,0,18,1]).value,"0 unidades");
  assert.match(run("control-de-almacenes", [10, 12, 12, 10]).note, /diferencias/);
});

test("La lista descargable de cierre refleja las tareas marcadas y se reinicia", async t => {
  const { GuideTool } = load("@/components/sections/guide-tool");
  let state;
  t.mock.method(React, "useState", init => {
    state ??= init();
    return [state, update => { state = typeof update === "function" ? update(state) : update; }];
  });
  const component = GuideTool({ slug: "software-para-tiendas" }).props.children[1].type;
  function controls() {
    const nodes = [];
    function visit(node) {
      React.Children.forEach(node, child => {
        if (!React.isValidElement(child)) return;
        if (["a", "button", "input"].includes(child.type)) nodes.push(child.props);
        visit(child.props.children);
      });
    }
    visit(component());
    return nodes;
  }
  const file = () => decodeURIComponent(controls().find(p => p.download).href);
  assert.equal(file().match(/\[ \]/g).length, 5);
  controls().find(p => p.type === "checkbox").onChange();
  assert.equal(file().match(/\[x\]/g).length, 1);
  const link = controls().find(p => p.download);
  const previous = Object.getOwnPropertyDescriptor(globalThis,"window");
  t.after(() => { if (previous) Object.defineProperty(globalThis,"window",previous); else delete globalThis.window; });
  let clear;
  globalThis.window = {setTimeout(fn) { clear = fn; }};
  const anchor = {href:link.href};
  link.onClick({currentTarget:anchor});
  assert.ok(anchor.href.startsWith("blob:"));
  assert.equal(await (await fetch(anchor.href)).text(), decodeURIComponent(link.href.split(",")[1]));
  clear();
  assert.equal(anchor.href,link.href);
  controls().find(p => p.children === "Reiniciar lista").onClick();
  assert.doesNotMatch(file(), /\[x\]/);
});

if (process.env.CAPELLA_CHECK_BUILD === "1") {
  test("Las nueve guías tienen respuestas, enlaces y datos estructurados en HTML", () => {
    const { lessons } = load("@/lib/learning");
    const read = file => fs.readFileSync(path.resolve(root, "../.next/server/app", file + ".html"), "utf8");
    const hub = read("ayuda");
    assert.equal(lessons.length,9);
    assert.equal(new Set(lessons.map(item=>item.title)).size,9);
    for (const item of lessons) {
      assert.ok(hub.includes('href="/'+item.slug+'"'));
      const html = read(item.slug);
      const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
      assert.equal(schema["@graph"][1].mainEntityOfPage,"https://www.capellaops.com/"+item.slug);
      const body = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,"");
      assert.ok(body.includes(item.answer));
      for(const next of item.next) assert.ok(body.includes('href="/'+next+'"'));
      if(item.file) assert.ok(body.includes('href="/recursos/'+item.file+'.xlsx"'));
      for (const name of ["llms.txt","llms-full.txt"]) {
        assert.ok(fs.readFileSync(path.resolve(root,"../public",name),"utf8").includes("/"+item.slug+")"));
      }
    }
  });

  test("La web contiene los datos de empresa, los ejercicios y la oferta del plan correcto", () => {
    const { company } = load("@/lib/company");
    const { guides } = load("@/lib/guides");
    const { infoLinks } = load("@/lib/public-pages");
    const html = name => fs.readFileSync(path.resolve(root, "../.next/server/app", name + ".html"), "utf8");
    const about = html("nosotros");
    for (const link of infoLinks) {
      assert.ok(about.includes('href="' + link.href + '"'));
      assert.ok(html(link.href.slice(1)).includes(company.legalName));
    }
    for (const email of [company.sales, company.support, company.privacy]) {
      assert.ok(html("contacto").includes("mailto:" + email));
    }
    for (const g of guides) {
      const source = html(g.slug);
      const plan = catalog.plans.find(p => p.code === g.plan);
      assert.ok(source.includes('id="herramienta"'));
      assert.ok(html("ayuda").includes("/" + g.slug + "#herramienta"));
      assert.ok(source.includes('href="/demo?plan=' + g.plan + '&amp;periodo=mensual"'));
      assert.ok(source.includes("$" + plan.monthlyPrice));
    }
  });
}

test("GA4 requiere permiso, excluye rutas privadas y no duplica vistas ni envía datos del formulario", t => {
  const ga=load("@/lib/web-analytics");
  const saved = new Map();
  const scripts = [];
  const storage = {getItem:k=>saved.get(k)??null, setItem:(k,v)=>saved.set(k,v)};
  const w = {location:new URL("https://www.capellaops.com/demo?nombre=privado")};
  const doc = {referrer:"https://www.google.com/?q=privado",title:"Demo",cookie:"",
    createElement:()=>({}),head:{appendChild:s=>scripts.push(s)}};
  for (const [key,value] of Object.entries({window:w,document:doc,navigator:{},localStorage:storage,sessionStorage:storage})) {
    const before=Object.getOwnPropertyDescriptor(globalThis,key);
    t.after(()=>{ if(before) Object.defineProperty(globalThis,key,before); else delete globalThis[key]; });
    Object.defineProperty(globalThis,key,{value,configurable:true});
  }
  ga.pageView("/demo");
  saved.set(ga.preference,"no");
  ga.pageView("/demo");
  saved.set(ga.preference,"yes");
  ga.pageView("/metricas");
  navigator.globalPrivacyControl=true;
  ga.pageView("/demo");
  navigator.globalPrivacyControl=false;
  assert.equal(scripts.length,0);
  ga.pageView("/demo"); ga.pageView("/demo"); ga.trackAnalytics("generate_lead","/demo");
  assert.equal(scripts.length,1);
  assert.equal(w.dataLayer.filter(x=>x[1]==="page_view").length,1);
  assert.equal(w.dataLayer.filter(x=>x[1]==="generate_lead").length,1);
  assert.ok(!JSON.stringify(w.dataLayer).includes("privado"));
  saved.set(ga.preference,"no"); ga.disableAnalytics();
  const count=w.dataLayer.length;
  ga.trackAnalytics("demo_click","/demo");
  assert.equal(w.dataLayer.length,count);
});

test("El navegador simulado registra una vista por ruta y distingue clics internos, correo y descargas", t => {
  const { guideSlugs } = load("@/lib/public-pages");
  const captured = [];
  const saved = ["window", "navigator", "document", "Element", "sessionStorage"].map(k => [k, Object.getOwnPropertyDescriptor(globalThis,k)]);
  t.after(() => {
    for (const [k,v] of saved) if (v) Object.defineProperty(globalThis,k,v); else delete globalThis[k];
  });
  const location = new URL("https://www.capellaops.com/?utm_source=google&utm_medium=cpc&utm_campaign=guias");
  const storage = new Map();
  let listener, cleanup, route;
  class Target {
    constructor(url, download = false) { this.url = new URL(url, location); this.download = download; }
    closest() { return Object.assign(this.url, {hasAttribute: name => name === "download" && this.download}); }
  }
  const doc = {
    addEventListener(type, fn, capture) { assert.ok(["click","input","toggle"].includes(type)); assert.equal(capture,true); if(type==="click") listener = fn; },
    removeEventListener(type, fn, capture) { assert.equal(capture,true); if(type==="click"){ assert.equal(listener,fn); listener = null; } }
  };
  for (const [k,value] of Object.entries({window:{location}, document:doc, navigator:{}, Element:Target, sessionStorage:{
    getItem:k=>storage.get(k), setItem:(k,v)=>storage.set(k,v)
  }})) Object.defineProperty(globalThis,k,{configurable:true,value});
  const previous = {current:""};
  t.mock.method(React, "useRef", () => previous);
  t.mock.method(React, "useEffect", fn => { cleanup?.(); cleanup = fn(); });
  t.mock.method(globalThis, "fetch", async (url, init) => {
    captured.push([new URL(url, location).searchParams, init]);
    return new Response(null,{status:204});
  });
  const file = path.join(root,"components/sections/visit.tsx");
  const output = ts.transpileModule(fs.readFileSync(file,"utf8"), {
    compilerOptions:{ module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2022 }
  }).outputText;
  const mod = {};
  compileFunction(output, ["exports","require"])(mod, id => id === "next/navigation" ? {usePathname:()=>route} : load(id));
  for (const slug of guideSlugs) {
    route = "/" + slug;
    location.pathname = route;
    mod.Visit();
    mod.Visit();
    location.search = "";
    for (const url of ["/demo?plan=pro","/planes","mailto:example@example.invalid"]) {
      listener({isTrusted:true,target:new Target(url)});
    }
    listener({isTrusted:true,target:new Target("data:text/plain,private", true)});
    assert.deepEqual(captured.slice(-5).map(([q])=>q.get("event")), ["view","demo_click","plans_click","contact_click","template_download"]);
    for (const [q,init] of captured.slice(-5)) {
      assert.equal(q.get("campaign"),"google/cpc/guias");
      assert.equal(q.get("path"),route);
      assert.equal(init.credentials,"omit");
      assert.equal(q.size,3);
    }
  }
  navigator.doNotTrack = "1";
  route = "/contacto";
  mod.Visit();
  listener({isTrusted:true,target:new Target("/demo")});
  assert.equal(captured.length,50);
});

test("Una entrega rechazada conserva el identificador y el origen sin copiar la respuesta", async t => {
  const { metric } = load("@/lib/metrics");
  env.CAPELLA_METRICS_API = "https://example.invalid";
  env.CAPELLA_METRICS_KEY = "x".repeat(32);
  t.after(() => { delete env.CAPELLA_METRICS_API; delete env.CAPELLA_METRICS_KEY; });
  let warning, id;
  t.mock.method(console, "info", () => {});
  t.mock.method(console, "warn", line => { warning = line; });
  t.mock.method(globalThis, "fetch", async (_,options) => {
    id = JSON.parse(options.body).id;
    return new Response("private", {status:400});
  });
  await metric("view","/planes","","","google/cpc/qa");
  assert.equal(warning, "capella_metrics_unavailable|" + id + "|http_400|view|/planes|google/cpc/qa");
});

test("El informe pagina los archivos privados, filtra fechas, páginas y campañas de prueba", async t => {
  const { filters, report, routes } = load("@/lib/web-report");
  const { dashboard } = load("@/app/metricas/view");
  const parse = s => filters(new URLSearchParams(s), Date.parse("2026-12-31"));
  const q = "desde=2026-12-01&hasta=2026-12-31";
  assert.equal(routes.length, 29);
  for (const bad of ["pagina=/metricas","desde=2026-02-30","desde=2026-11-01","hasta=2027-01-01","desde=2026-12-31&hasta=2026-12-30"])
    assert.equal(parse(bad), null);
  const records = new Map();
  function add(path, event, campaign, date = "2026-12-01") {
    const id = crypto.randomUUID();
    records.set(date + path + "-" + event + "-" + id + ".json",
      { path, event, campaign, id, timestamp: date + "T12:00:00Z" });
  }
  for (const path of routes) add(path, "view", "google/cpc/web");
  add("/inventario-en-excel","tool_completed","-");
  add("/demo", "demo_accepted", "google/organic/busqueda");
  add("/ayuda", "contact_click", "-", "2026-12-31");
  add("/ayuda", "view", "google/cpc/qa_blob");
  add("/ayuda", "view", "-", "2026-11-30");
  add("/metricas", "view", "-");
  blob.list = async ({prefix,cursor}) => {
    assert.equal(prefix, "2026-12-");
    const files = [...records.keys()].map(pathname => ({pathname}));
    return { blobs: cursor ? files.slice(4) : files.slice(0,4), hasMore: !cursor, cursor:"next" };
  };
  blob.get = async key => ({ statusCode:200,stream:JSON.stringify(records.get(key)) });
  t.after(() => { delete blob.list; delete blob.get; });
  const all = await report(parse(q));
  assert.deepEqual(all.total, { views:29, clicks:1 });
  assert.equal(all.excluded,1);
  assert.equal(all.demos,1);
  assert.equal(all.organicDemos,1);
  assert.equal(all.interactions.tool_completed,1);
  assert.match(dashboard(parse(q), all), /Todas las páginas \(31\)/);
  assert.match(dashboard(parse(q), all), /Inicio<small>\/<\/small>/);
  const unified = dashboard(parse(q), all);
  assert.equal((unified.match(/data-page="/g)||[]).length,31);
  assert.ok(unified.includes("/panel-google.js"));
  for (const path of ["/politica-de-privacidad","/terminos-de-servicio"]) {
    const filter = parse(q + "&pagina=" + encodeURIComponent(path));
    const html = dashboard(filter, await report(filter));
    assert.equal((html.match(/data-page="/g)||[]).length,1);
    assert.ok(html.includes('data-page="' + path + '"'));
    assert.ok(!html.includes('class="stats"'));
  }
  for (const route of routes) {
    const single = await report(parse(q + "&pagina=" + encodeURIComponent(route)));
    assert.equal(single.pages.size, 1);
    assert.equal(single.pages.get(route).views, 1);
    assert.equal(single.total.clicks, route === "/ayuda" ? 1 : 0);
  }
  assert.equal(all.campaigns.get("google/cpc/web").views,29);
  assert.equal(all.actions.contact_click,1);
  const f = parse(q + "&pagina=/ayuda&qa=1");
  const filtered = await report(f);
  assert.deepEqual(filtered.total, {views:2,clicks:1});
  assert.match(dashboard(f,filtered),/qa_blob/);
  assert.doesNotMatch(dashboard(parse(q),all),/qa_blob/);
});

test("Panel privado con alta única, contraseña, TOTP de un uso, expiración y cierre de sesión", async t => {
  const { NextRequest } = require("next/server");
  const { createHash } = require("node:crypto");
  const { GET, POST } = load("@/app/metricas/route");
  const { authenticator, random, login, valid, account } = load("@/lib/web-admin");
  const origin = "https://www.capellaops.com";
  const key = random();
  env.WEB_ADMIN_ACTIVATION_SHA256 = createHash("sha256").update(key).digest("hex");
  let saved, writes = 0;
  blob.get = async () => saved && {statusCode:200, stream:saved, blob:{etag:String(writes)}};
  blob.list = async () => ({blobs:[],hasMore:false});
  t.mock.method(blob, "put", async (name,body,opts) => {
    assert.equal(name,"admin/web-v1.json");
    assert.equal(opts.access,"private");
    if (saved) assert.equal(opts.ifMatch, String(writes));
    else assert.equal(opts.allowOverwrite,false);
    saved = body;
    writes++;
  });
  t.after(() => { delete blob.get; delete blob.list; delete env.WEB_ADMIN_ACTIVATION_SHA256; });
  const submit = (data,cookie="",site=origin) => POST(new NextRequest(origin+"/metricas",{
    method:"POST",headers:{origin:site,cookie},body:new URLSearchParams(data)
  }));
  const read = (cookie="") => GET(new NextRequest(origin+"/metricas",{headers:{cookie}}));
  const anonymous = await read();
  assert.equal((await submit({accion:"historico"})).status,403);
  assert.match(anonymous.headers.get("cache-control"),/no-store/);
  assert.doesNotMatch(await anonymous.text(),/Actividad diaria/);
  assert.equal((await submit({accion:"activar",clave:key},"","https://example.invalid")).status,403);
  assert.equal((await submit({accion:"activar",clave:"invalid"})).status,403);
  const start = await submit({accion:"activar",clave:key});
  assert.match(await start.text(),/data:image\/png/);
  const setup = start.cookies.get("__Host-web-setup").value;
  const secret = setup.split(".")[1];
  const password = random();
  const otp = authenticator(secret).generate();
  const result = await submit({accion:"alta",password,otp},"__Host-web-setup="+setup);
  assert.equal(result.status,303);
  const session = result.cookies.get("__Host-web-session");
  assert.ok(session.httpOnly && session.secure);
  const cookie = session.name+"="+session.value;
  for (const value of [password,key,secret,session.value]) assert.ok(!saved.includes(value));
  assert.equal((await submit({accion:"activar",clave:key})).status,403);
  assert.match(await (await read(cookie)).text(),/Actividad diaria/);
  assert.equal(await login(password,otp),null);
  assert.equal(await login(random(),otp),null);
  assert.equal(valid(await account(),random()),false);
  const now = Date.now();
  t.mock.method(Date,"now",()=>now+3700000);
  assert.equal(valid(await account(),session.value),false);
  const fresh = authenticator(secret).generate({timestamp:Date.now()});
  const second = await submit({accion:"entrar",password,otp:fresh});
  assert.equal(second.status,303);
  const current = second.cookies.get(session.name).value;
  assert.ok(valid(await account(),current));
  await submit({accion:"salir"},session.name+"="+current);
  assert.equal(valid(await account(),current),false);
});

test("Search Console restringe el dominio, compara periodos y escapa consultas", async t=>{
  const {searchReport}=load("@/lib/search-console");
  const {filters}=load("@/lib/web-report");
  const {dashboard}=load("@/app/metricas/view");
  const f=filters(new URLSearchParams("desde=2026-01-01&hasta=2026-01-07"),Date.UTC(2026,1,1));
  assert.equal((await searchReport(f)).state,"unconfigured");
  const orig=global.fetch;
  t.after(()=>{global.fetch=orig; delete env.VERCEL_ENV});
  env.VERCEL_ENV="production";
  const calls=[];
  global.fetch=async(url,opts)=>{
    if(url==="https://sts.googleapis.com/v1/token"){
      assert.equal(JSON.parse(opts.body).subjectToken,"test-oidc");
      return Response.json({access_token:"test"});
    }
    if(url.startsWith("https://iamcredentials.googleapis.com/")){
      assert.deepEqual(JSON.parse(opts.body).scope,["https://www.googleapis.com/auth/webmasters.readonly"]);
      return Response.json({accessToken:"readonly"});
    }
    assert.equal(opts.headers.Authorization,"Bearer readonly");
    assert.ok(url.endsWith("/sites/https%3A%2F%2Fwww.capellaops.com%2F/searchAnalytics/query"));
    calls.push(JSON.parse(opts.body));
    return Response.json({rows:[{keys:["<script>"],clicks:1,impressions:4,ctr:.25,position:3}]});
  };
  const s=await searchReport(f);
  assert.equal(s.state,"ready");
  assert.equal(calls.length,4);
  assert.equal(s.previous.startDate,"2025-12-25");
  const re=new RegExp(calls[0].dimensionFilterGroups[0].filters[0].expression);
  assert.ok(re.test("https://www.capellaops.com/ayuda"));
  assert.ok(!re.test("https://www.capellaops.com/metricas"));
  assert.ok(!re.test("https://example.invalid/"));
  const html=dashboard(f,{total:{clicks:0,views:0},days:new Map(),pages:new Map(),campaigns:new Map(),demos:0,organicDemos:0,actions:{},interactions:Object.fromEntries(Object.keys(load("@/lib/public-pages").engagement).map(k=>[k,0]))},s);
  assert.match(html,/25\.00%/);
  assert.match(html,/&lt;script&gt;/);
  global.fetch=async()=>new Response(null,{status:403});
  assert.equal((await searchReport(f)).state,"unavailable");
});

test("Referencia de Google sin búsqueda privada, respeta publicidad y campañas existentes",t=>{
  const {campaign}=load("@/lib/campaign");
  const storage=new Map();
  const location={search:""};
  for (const [key,value] of Object.entries({window:{location},document:{referrer:"https://www.google.com.mx/search?q=privado"},navigator:{},sessionStorage:{
    getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}})) {
    const old=Object.getOwnPropertyDescriptor(globalThis,key);
    t.after(()=>{if(old)Object.defineProperty(globalThis,key,old);else delete globalThis[key]});
    Object.defineProperty(globalThis,key,{configurable:true,value});
  }
  assert.equal(campaign(),"google/organic/busqueda");
  location.search="?gclid=123";
  assert.equal(campaign(),"-");
  location.search="?utm_source=linkedin&utm_medium=social&utm_campaign=recursos_distribuidores";
  assert.equal(campaign(),"linkedin/social/recursos_distribuidores");
  location.search="";
  assert.equal(campaign(),"linkedin/social/recursos_distribuidores");
});

test("La captura privada valida datos y distingue cero clics de datos ausentes",async t=>{
  const {parseHistory,saveHistory,readHistory}=load("@/lib/search-history");
  const data={start:"2026-01-02",end:"2026-01-08",clicks:"0",impressions:"50",position:"3.4"};
  for(const bad of [{start:"2026-02-30"},{clicks:""},{impressions:"0"},{position:"NaN"},{clicks:"2.1"},{end:"2025-12-31"}])assert.equal(parseHistory({...data,...bad}),null);
  const h=parseHistory(data);
  assert.equal(h.clicks,0);
  let stored;
  t.mock.method(blob,"put",async(k,v,opts)=>{assert.equal(opts.access,"private");stored=v});
  blob.get=async()=>({statusCode:200,stream:stored});
  t.after(()=>{delete blob.get});
  await saveHistory(h);
  assert.deepEqual(await readHistory(),h);
});

test("El inicio de la prueba coincide con el registro por correo en el portal", async () => {
  const content = [await demo({}), render(React.createElement(PricingSection))];
  for (const route of ["terminos-de-servicio", "politica-de-privacidad", "preguntas-frecuentes"]) {
    const Page = load("@/app/" + route + "/page").default;
    content.push(render(React.createElement(Page)));
  }
  for (const name of ["llms.txt", "llms-full.txt"]) {
    content.push(fs.readFileSync(path.join(root, "../public", name), "utf8"));
  }
  for (const text of content) {
    assert.match(text, /correo electr\u00f3nico/i);
    assert.doesNotMatch(text, /\bSMS\b|Twilio/i);
  }
});

test("Seguimiento privado de 150 consultas y páginas objetivo públicas", () => {
  const {campaignKey}=load("@/lib/campaign");
  for (const origin of ["capterra","g2"]) {
    const key=origin+"/referral/perfil_inventarios";
    assert.equal(campaignKey(key),key);
  }
  const targets = require("../src/lib/seo-targets.json");
  const {publicRoutes} = load("@/lib/public-pages");
  const terms = Object.values(targets).flat();
  assert.equal(terms.length,150);
  assert.equal(targets["/gestion-de-proyectos"].length,54);
  assert.ok(targets["/gestion-de-proyectos"].includes("gestión de proyectos"));
  assert.equal(new Set(terms.map(t=>t.normalize("NFD").replace(/[\u0300-\u036f]/g,""))).size,terms.length);
  for(const term of terms) assert.match(term,/^[a-záéíóúñ ]+$/);
  for(const url of Object.keys(targets)) assert.ok(publicRoutes.includes(url));
  const {entry} = load("@/app/metricas/view");
  assert.doesNotMatch(entry(),/data-targets|panel-google/);
});

if(process.env.CAPELLA_CHECK_BUILD==="1") test("Guías con comparación y demostraciones locales accesibles sin JS",()=>{
  for(const [slug,clip] of [["software-de-inventario","reorden"],["inventario-en-excel","saldos"]]){
    const page=fs.readFileSync(path.resolve(__dirname,"../.next/server/app/"+slug+".html"),"utf8").split("</main>")[0];
    assert.match(page,/<video[^>]+controls/);
    assert.ok(page.includes("/recursos/"+clip+".mp4") && page.includes('id="video"'));
    for(const ext of ["mp4","jpg"])assert.ok(fs.statSync(path.resolve(__dirname,"../public/recursos/"+clip+"."+ext)).size>10000);
    assert.ok(!page.includes("data-targets"));
    if(clip==="reorden")assert.ok(page.includes('id="comparar"') && page.includes("www.odoo.com") && page.includes("www.zoho.com"));
  }
});
