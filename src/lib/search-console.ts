import { getVercelOidcToken } from "@vercel/oidc";
import type { Filters } from "./web-report";
import { pages } from "./public-pages";

type Row = {keys?:string[]; clicks:number; impressions:number; ctr:number; position:number};
const property = "https://www.capellaops.com/";
const provider = "//iam.googleapis.com/projects/480748242052/locations/global/workloadIdentityPools/capella-web-gsc/providers/vercel-web";
const email = "capella-web-gsc@capella-ops.iam.gserviceaccount.com";

async function accessToken(signal:AbortSignal) {
  const subjectToken = await getVercelOidcToken();
  const exchange = await fetch("https://sts.googleapis.com/v1/token", {
    method:"POST",cache:"no-store",redirect:"error",signal,
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({
      audience:provider,subjectToken,subjectTokenType:"urn:ietf:params:oauth:token-type:jwt",
      grantType:"urn:ietf:params:oauth:grant-type:token-exchange",
      requestedTokenType:"urn:ietf:params:oauth:token-type:access_token",
      scope:"https://www.googleapis.com/auth/cloud-platform"
    })
  });
  if(!exchange.ok) throw Error("Federation");
  const federated = (await exchange.json()).access_token;
  if(!federated) throw Error("Federation");
  const account = await fetch("https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/"+email+":generateAccessToken",{
    method:"POST",cache:"no-store",redirect:"error",signal,
    headers:{Authorization:"Bearer "+federated,"Content-Type":"application/json"},
    body:JSON.stringify({scope:["https://www.googleapis.com/auth/webmasters.readonly"],lifetime:"600s"})
  });
  if(!account.ok) throw Error("Identity");
  const token = (await account.json()).accessToken;
  if(!token) throw Error("Identity");
  return token;
}

export async function searchReport(f:Filters) {
  if(process.env.VERCEL_ENV!=="production") return {state:"unconfigured"} as const;
  try {
    const signal=AbortSignal.timeout(12000);
    const token=await accessToken(signal);
    const paths = f.page ? [f.page] : [...pages,"/politica-de-privacidad","/terminos-de-servicio"];
    const expression = "^https://www[.]capellaops[.]com("+paths.join("|")+")$";
    const dateAgo = (d:string) => new Date(Date.parse(d)-f.days.length*86400000).toISOString().slice(0,10);
    const previous = {startDate:dateAgo(f.start),endDate:dateAgo(f.end)};
    async function query(dimensions:string[],period={startDate:f.start,endDate:f.end}):Promise<Row[]> {
      const res = await fetch("https://www.googleapis.com/webmasters/v3/sites/" + encodeURIComponent(property) + "/searchAnalytics/query",{
        method:"POST",cache:"no-store",redirect:"error",signal,
        headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},
        body:JSON.stringify({...period,type:"web",dataState:"all",dimensions,rowLimit:dimensions[0]==="page"?paths.length:50,
          dimensionFilterGroups:[{filters:[{dimension:"page",operator:"includingRegex",expression}]}]})
      });
      if(res.status===403) throw Error("Permission");
      if(!res.ok) throw Error("Query");
      return (await res.json()).rows ?? [];
    }
    const [current,prior,queries,urls] = await Promise.all([query([]),query([],previous),query(["query"]),query(["page"])]);
    return {state:"ready",current,prior,queries,urls,previous} as const;
  } catch (error) {
    const reason = error instanceof Error ? error.message : "";
    return {state:"unavailable", reason:["Federation","Identity","Permission","Query"].includes(reason)?reason:"Network"} as const;
  }
}
export type SearchReport = Awaited<ReturnType<typeof searchReport>>;
