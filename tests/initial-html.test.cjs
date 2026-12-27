// Run after next build. CAPELLA_CHECK_LIVE=1 also checks the public site via GET only.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const { once } = require("node:events");
const root = path.join(__dirname, "../.next");
const base = "https://www.capellaops.com";
const build = name => fs.readFileSync(path.join(root, "server/app", name), "utf8");
const urls = xml => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([,url]) => new URL(url).href).sort();
const plain = html => html.replace(/<[^>]+>/g, " ").replace(/\s+/g," ").trim();

function check(html, url) {
  // Do not count React payloads, structured data or hidden streaming templates as page text.
  const document = html.replace(/<(script|style|template|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, "");
  const main = document.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] || "";
  assert.equal((main.match(/<h1\b/g) || []).length, 1, url);
  assert.ok(plain(main.match(/<h1\b[^>]*>(.*?)<\/h1>/s)?.[1] || ""), url);
  assert.ok(plain(main).split(" ").length >= 40, "Insufficient initial text: " + url);
  assert.match(document, /<meta name="robots" content="[^"]*max-image-preview:large/);
  assert.match(document, /<title>[^<]+<\/title>/);
  assert.match(document, /<meta name="description" content="[^"]+"/);
  assert.doesNotMatch(document, /<meta[^>]+name="(?:robots|googlebot)"[^>]*content="[^"]*\b(?:noindex|none)\b/i);
  assert.equal(new URL(document.match(/rel="canonical" href="([^"]+)"/)?.[1]).href, url);
  assert.match(document, /<a\b[^>]*href="\/planes"/);
  if (url === base + "/planes") assert.match(plain(main), /14\.99.*24\.99.*39\.99/);
  if (url === base + "/demo") assert.match(main, /<form\b/);
  return plain(main);
}

async function read(url) {
  const response = await fetch(url, { redirect:"error", signal:AbortSignal.timeout(12000) });
  assert.equal(response.status, 200, url);
  assert.doesNotMatch(response.headers.get("x-robots-tag") || "", /\b(noindex|none)\b/i, url);
  return response.text();
}

// Serve this build on an ephemeral loopback port, including the dynamic demo.
// Never depend on a previous deployment or expose a preview to the network.
async function candidate(t) {
  const app = require("next")({ dev: false, dir: path.resolve(root, ".."), hostname: "127.0.0.1" });
  t.after(() => app.close());
  await app.prepare();
  const server = http.createServer(app.getRequestHandler());
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => {
    server.close();
    server.closeAllConnections();
  });
  return "http://127.0.0.1:" + server.address().port;
}

test("HTML inicial sin JavaScript: 31 páginas y Demo Pro anual", { timeout: 90000 }, async t => {
  const expected = urls(build("sitemap.xml.body"));
  assert.equal(expected.length, 31);
  assert.equal(new Set(expected).size, 31);
  for (const page of ["/", "/demo","/planes","/producto","/modulos","/distribuidores","/nosotros","/contacto","/ayuda","/preguntas-frecuentes","/politica-de-privacidad","/terminos-de-servicio","/software-de-inventario","/control-de-almacenes","/punto-de-venta","/sistema-de-inventario-y-ventas","/kardex-de-inventario","/gestion-de-compras","/software-para-ferreterias","/software-para-tiendas","/crm-para-pymes","/gestion-de-proyectos"]) {
    assert.ok(expected.includes(base+page),page);
  }
  const origin = await candidate(t);
  const targets = [origin];
  if (process.env.CAPELLA_CHECK_LIVE === "1") targets.push(base);

  for (const target of targets) {
    assert.deepEqual(urls(await read(target + "/sitemap.xml")), expected);
    for (const url of expected) {
      const { pathname } = new URL(url);
      assert.equal(url, base + pathname);
      assert.match(pathname, /^\/[a-z-]*$/);
      assert.notEqual(pathname, "/metricas");
      const html = await read(target + pathname);
      const text = check(html, url);
      if (pathname === "/software-para-ferreterias") {
        assert.match(text, /Inventario de ferretería en Excel/);
        assert.match(text, /Faltante de 4 unidades/);
        assert.ok(html.includes('href="/recursos/ferreteria.xlsx"'));
        assert.ok(html.includes('src="/recursos/ferreteria.mp4"'));
        assert.ok(html.includes('href="/inventario-en-excel#saldo-negativo"'));
      }
      if (pathname === "/inventario-en-excel") {
        assert.match(text, /Cómo corregir un saldo negativo en Excel/);
        assert.ok(html.includes('href="/software-para-ferreterias#cajas"'));
      }
      if (pathname === "/gestion-de-proyectos") {
        assert.match(text, /gestión de proyectos para pymes en México/i);
        assert.match(text, /Calculadora de avance de proyectos/);
        assert.match(text, /Alcanza el tiempo para la entrega/);
        for (const name of ["cronograma", "seguimiento"]) {
          assert.ok(html.includes('href="/recursos/' + name + '-proyecto.xlsx"'));
        }
      }
      console.log(pathname, text.split(" ").length, "palabras en main");
      if (target === base) await new Promise(resolve => setTimeout(resolve, 300));
    }
    const pro = check(await read(target + "/demo?plan=pro&periodo=anual"), base + "/demo");
    assert.match(pro, /Plan Pro.*254\.90 USD al año/);
    console.log(target === base ? "Producción" : "Compilación", "HTML OK 31/31 + Demo Pro anual");
  }
});
