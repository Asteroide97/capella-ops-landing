const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

for(const qa of ["0","1"]) {
  test("Panel GA4 separa clics, demos, altas y columnas de búsqueda · incluir QA "+qa,async()=>{
    const elements = new Map(), requests=[];
    const node = ()=>({children:[],append(...items){this.children.push(...items);},querySelector:()=>null});
    const cells = Array.from({length:10},node);
    const document = {
      querySelectorAll:()=>[{dataset:{page:"/planes"},cells}],
      getElementById:id=>{
        if(!elements.has(id))elements.set(id,node());
        return elements.get(id);
      },
      addEventListener(){},createElement:node,head:node()
    };
    document.getElementById("google-report").dataset={qa,from:"2026-12-27",to:"2026-12-27"};
    const source=fs.readFileSync(require.resolve("../public/panel-google.js"),"utf8");
    const start=source.indexOf("  async function query(");
    const end=source.indexOf("  async function weekly(");
    const fetch=async(url,opts)=>{
      requests.push(JSON.parse(opts.body));
      const rows=url.includes("analyticsdata") ?
        ["page_view","template_download","register_click","generate_lead","sign_up"].map((value,i)=>({
          dimensionValues:[{value:"/planes"},{value}],metricValues:[{value:String(i+1)}]
        })) : [{keys:["https://www.capellaops.com/planes"],impressions:20,clicks:2,ctr:0.1,position:3}];
      return {ok:true,json:async()=>({rows})};
    };
    vm.runInNewContext(source.slice(0,start)+source.slice(start,end)+" report(); })();",
      {document,fetch,AbortController});
    await new Promise(resolve=>setImmediate(resolve));
    assert.deepEqual(cells.slice(1).map(c=>c.textContent),["1","2","3","4","5","20","2","10.00%","3.0"]);
    const clauses=requests[0].dimensionFilter.andGroup.expressions;
    assert.ok(clauses.find(c=>c.filter?.fieldName==="eventName").filter.inListFilter.values.includes("sign_up"));
    assert.deepEqual(clauses.filter(c=>c.notExpression).map(c=>c.notExpression.filter.stringFilter.value),
      qa==="1"?[]:["qa_","qa-"]);
  });
}
