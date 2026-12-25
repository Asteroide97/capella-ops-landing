const assert = require("node:assert/strict");
const test = require("node:test");
const ts = require("typescript");
const fs = require("node:fs");
const {buildCustomRoute} = require("next/dist/lib/build-custom-route");
const {getPathMatch} = require("next/dist/shared/lib/router/utils/path-match");

test("Portadas antiguas redirigen sin afectar Planes, Demo o API", async () => {
  const config = {};
  const source = fs.readFileSync(require.resolve("../next.config.ts"), "utf8");
  Function("exports", ts.transpile(source, {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022}))(config);
  const [route] = await config.default.redirects();
  const entry = buildCustomRoute("redirect", route, ["/_next"]);
  assert.equal(entry.destination, "/");
  assert.equal(entry.statusCode, 308);
  const match = getPathMatch(route.source);
  for(const p of ["/home","/Home"]) {
    assert.ok(match(p));
    assert.match(p,new RegExp(entry.regex));
  }
  for(const p of ["/", "/planes", "/demo", "/home/foo", "/api/demo", "/homepage"]) assert.equal(match(p),false);
});
