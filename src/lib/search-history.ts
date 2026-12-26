import { get, put } from "@vercel/blob";

const key = "search-console/web-history.json";
const date = (v:unknown):v is string => typeof v==="string" && /^\d{4}-\d{2}-\d{2}$/.test(v)
  && Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0,10)===v;

export function parseHistory(input:Record<string,unknown>) {
  const {start,end}=input;
  if(!date(start)||!date(end)||start>end||Date.parse(end)>Date.now()) return null;
  const values=[input.impressions,input.clicks,input.position];
  if(!values.every(v=>(typeof v==="number"||typeof v==="string")&&/^\d+(\.\d+)?$/.test(String(v)))) return null;
  const [impressions,clicks,position]=values.map(Number);
  if(!Number.isSafeInteger(impressions)||impressions<1||!Number.isSafeInteger(clicks)
    ||clicks<0||position<1||!Number.isFinite(position)) return null;
  return {start,end,impressions,clicks,position};
}

export type HistoryRow=NonNullable<ReturnType<typeof parseHistory>>;

export async function saveHistory(row:HistoryRow) {
  await put(key,JSON.stringify(row),{access:"private",contentType:"application/json",addRandomSuffix:false,allowOverwrite:true});
}

export async function readHistory(){
  try {
    const response=await get(key,{access:"private",useCache:false});
    if(response?.statusCode!==200) return null;
    return parseHistory(await new Response(response.stream).json());
  } catch {return null;}
}
