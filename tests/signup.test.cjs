const test=require("node:test");
const assert=require("node:assert/strict");
const path=require("node:path");
const fs=require("node:fs");
const ts=require("typescript");
const React=require("react");
const root=path.join(__dirname,"../src");
const loaded=new Map();

function load(id,parent=root) {
  if(!id.startsWith("@/") && !id.startsWith(".")) return require(id);
  const base=id.startsWith("@/")?path.join(root,id.slice(2)):path.resolve(parent,id);
  if(loaded.has(base))return loaded.get(base);
  const fileName=fs.existsSync(base+".ts")?base+".ts":base+".tsx";
  const code=ts.transpileModule(fs.readFileSync(fileName,"utf8"),{fileName,compilerOptions:{
    module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX
  }}).outputText;
  const out={};
  require("node:vm").compileFunction(code,["exports","require"],{filename:fileName})(
    out,dep=>load(dep,path.dirname(fileName)));
  loaded.set(base,out);
  return out;
}

function signupBrowser(t) {
  const data = new Map(), scripts = [], listeners = new Map();
  const storage = { get length(){return data.size;}, key:i=>Array.from(data.keys())[i],
    getItem:k=>data.get(k)??null, setItem:(k,v)=>data.set(k,v), removeItem:k=>data.delete(k) };
  const parent = { postMessage:t.mock.fn() };
  const w = { location:new URL("https://www.capellaops.com/medicion/alta"), top:parent, parent,
    addEventListener:(k,fn)=>listeners.set(k,fn),removeEventListener:k=>listeners.delete(k) };
  const doc = {cookie:"",title:"private",referrer:"https://app.capellaops.com/private",
    createElement:()=>({}),head:{appendChild:s=>scripts.push(s)}};
  let queue = Promise.resolve();
  const nav = {locks:{request:(_,fn)=>queue=queue.then(fn)}};
  for (const [key,value] of Object.entries({window:w,document:doc,navigator:nav,localStorage:storage,sessionStorage:storage})) {
    const old=Object.getOwnPropertyDescriptor(globalThis,key);
    t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key]);
    Object.defineProperty(globalThis,key,{value,configurable:true});
  }
  const modules=["lib/web-analytics","pages/medicion/alta"].map(key=>path.join(root,key));
  const original=modules.map(key=>loaded.get(key));
  modules.forEach(key=>loaded.delete(key));
  t.after(()=>modules.forEach((key,i)=>original[i]?loaded.set(key,original[i]):loaded.delete(key)));
  const ga = load("@/lib/web-analytics");
  const issue = (source="google/cpc/qa-r16") =>
    new URLSearchParams(ga.registrationFragment("/planes",source).slice(1)).get("ref");
  const events = ()=>(w.dataLayer??[]).filter(x=>x[0]==="event");
  return {ga,w,data,scripts,issue,events,listeners,nav,storage,parent};
}

test("GA4 solo entrega una alta por referencia, sin datos privados ni vistas adicionales",async t=>{
  const {ga,w,data,issue,events,scripts} = signupBrowser(t);
  data.set(ga.preference,"yes");
  const ref = issue();
  assert.ok(ref);
  assert.equal(events().length,0);
  await Promise.all(Array.from({length:24},()=>ga.verifiedSignup(ref)));
  assert.equal(scripts.length,1);
  assert.equal(events().length,1);
  const [[,name,params]]=events().map(x=>Array.from(x));
  assert.equal(name,"sign_up");
  assert.equal(params.method,"email");
  assert.equal(params.page_location,"https://www.capellaops.com/planes");
  assert.equal(params.campaign_name,"qa-r16");
  assert.equal(params.debug_mode,true);
  assert.equal(w.dataLayer.find(x=>x[0]==="config")[2].send_page_view,false);
  assert.equal(w.dataLayer.find(x=>x[0]==="consent")[2].ad_storage,"denied");
  assert.doesNotMatch(JSON.stringify(w.dataLayer),/private|app\.capellaops|medicion\/alta/);
  assert.ok(!JSON.stringify(w.dataLayer).includes(ref));
  await ga.verifiedSignup(ref);
  assert.equal(events().length,1);
});

test("Una aceptación anterior no autoriza el alta y un rechazo anterior se respeta", async t=>{
  const {ga,data,issue,events,nav,storage,scripts}=signupBrowser(t);
  for(const value of [null,"yes","no"]){
    if(value)data.set("capella.ga4.v1",value);
    assert.equal(ga.choice(),value==="no"?"no":null);
    assert.equal(issue(),null);
  }
  data.set(ga.preference,"yes");
  const ref=issue();
  data.set(ga.preference,"no"); await ga.verifiedSignup(ref);
  data.set(ga.preference,"yes"); await ga.verifiedSignup(ref);
  const second=issue(); ga.disableAnalytics(); await ga.verifiedSignup(second);
  for(const [k,v] of [["globalPrivacyControl",true],["doNotTrack","1"]]){
    const pending=issue(); nav[k]=v;
    assert.equal(issue(),null);
    assert.equal(ga.registrationFragment("/planes","google/cpc/mx"),"");
    await ga.verifiedSignup(pending); delete nav[k];
  }
  storage.setItem=()=>{throw Error("blocked");};
  assert.equal(ga.registrationFragment("/planes","google/cpc/mx"),"#campaign=google/cpc/mx");
  delete nav.locks; assert.equal(issue(),null);
  assert.equal(events().length,0);
  assert.equal(scripts.length,0);
});

test("Se descartan referencias caducadas, desconocidas o con destino privado", async t=>{
  const {ga,data,issue,events,w}=signupBrowser(t);
  data.set(ga.preference,"yes");
  for (const entry of ["0|/planes|-",Date.now()+5000+"|/metricas|-",Date.now()+5000+"|/planes|private"]){
    const ref=issue(); data.set("capella.signup."+ref,entry);
    await ga.verifiedSignup(ref);
  }
  await ga.verifiedSignup("invalid");
  await ga.verifiedSignup(crypto.randomUUID());
  const good=issue();
  w.location=new URL("https://example.invalid/");
  await ga.verifiedSignup(good);
  assert.equal(events().length,0);
});

test("El marco solo escucha al portal padre y no acepta el nombre de campaña recibido", async t=>{
  const {ga,data,issue,listeners,parent,events}=signupBrowser(t);
  data.set(ga.preference,"yes");
  const ref=issue("google/cpc/mx");
  let cleanup;
  t.mock.method(React,"useEffect",fn=>{cleanup=fn();});
  load("@/pages/medicion/alta").default();
  const origin="https://app.capellaops.com";
  assert.deepEqual(parent.postMessage.mock.calls[0].arguments,["capella:ready",origin]);
  const send=(o,s)=>listeners.get("message")?.({origin:o,source:s,data:{type:"capella:verified",ref,campaign:"private"}});
  send("https://example.invalid",parent); send(origin,{});
  await Promise.resolve(); assert.equal(events().length,0);
  send(origin,parent); send(origin,parent);
  await Promise.resolve();
  assert.equal(events().length,1);
  assert.equal(events()[0][2].campaign_name,"mx");
  assert.equal(events()[0][2].debug_mode,undefined);
  cleanup(); assert.equal(listeners.size,0);
});

test("QA se excluye de ambos informes y qa_ conserva la prueba local",()=>{
  const {isTestCampaign,websiteOnlyTest}=load("@/lib/campaign");
  assert.equal(isTestCampaign("google/cpc/qa-local"),true);
  assert.equal(isTestCampaign("google/cpc/qa_local"),true);
  assert.equal(isTestCampaign("google/cpc/qaestudio"),false);
  assert.equal(websiteOnlyTest("google/cpc/qa-local"),false);
  assert.equal(websiteOnlyTest("google/cpc/qa_local"),true);
});
