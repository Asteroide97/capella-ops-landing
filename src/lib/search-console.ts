import { sign } from "node:crypto";
import type { Filters } from "./web-report";
import { pages } from "./public-pages";

type Row = {keys?:string[]; clicks:number; impressions:number; ctr:number; position:number};
const endpoint = "https://oauth2.googleapis.com/token";
const encode = (data:object) => Buffer.from(JSON.stringify(data)).toString("base64url");

export async function searchReport(f:Filters) {
  const email = process.env.GSC_CLIENT_EMAIL;
  const key = process.env.GSC_PRIVATE_KEY;
  if (!email || !key) return {state:"unconfigured"} as const;
  try {
    const signal = AbortSignal.timeout(9000);
    const now = Math.floor(Date.now()/1000);
    const body = encode({alg:"RS256",typ:"JWT"})+"."+encode({
      iss:email,scope:"https://www.googleapis.com/auth/webmasters.readonly",
      aud:endpoint,iat:now,exp:now+600
    });
    const assertion = body+"."+sign("RSA-SHA256",Buffer.from(body),key.replaceAll("\\n","\n")).toString("base64url");
    const auth = await fetch(endpoint,{method:"POST",cache:"no-store",redirect:"error",signal,
      body:new URLSearchParams({grant_type:"urn:ietf:params:oauth:grant-type:jwt-bearer",assertion})});
    if(!auth.ok) throw Error();
    const token = (await auth.json()).access_token;
    if(!token) throw Error();
    const paths = f.page ? [f.page] : [...pages,"/politica-de-privacidad","/terminos-de-servicio"];
    const expression = "^https://www[.]capellaops[.]com("+paths.join("|")+")$";
    const dateAgo = (d:string) => new Date(Date.parse(d)-f.days.length*86400000).toISOString().slice(0,10);
    const previous = {startDate:dateAgo(f.start),endDate:dateAgo(f.end)};
    async function query(dimensions:string[],period={startDate:f.start,endDate:f.end}):Promise<Row[]> {
      const res = await fetch("https://www.googleapis.com/webmasters/v3/sites/sc-domain%3Acapellaops.com/searchAnalytics/query",{
        method:"POST",cache:"no-store",redirect:"error",signal,
        headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},
        body:JSON.stringify({...period,type:"web",dataState:"all",dimensions,rowLimit:dimensions[0]==="page"?22:50,
          dimensionFilterGroups:[{filters:[{dimension:"page",operator:"includingRegex",expression}]}]})
      });
      if(!res.ok) throw Error();
      return (await res.json()).rows ?? [];
    }
    const [current,prior,queries,urls] = await Promise.all([query([]),query([],previous),query(["query"]),query(["page"])]);
    return {state:"ready",current,prior,queries,urls,previous} as const;
  } catch {
    return {state:"unavailable"} as const;
  }
}
export type SearchReport = Awaited<ReturnType<typeof searchReport>>;
