import { metric, pages } from "@/lib/metrics";

export async function POST(request: Request) {
  if (request.headers.get("origin") !== "https://www.capellaops.com") {
    return new Response(null, { status: 403 });
  }
  const query = new URL(request.url).searchParams;
  const path = query.get("path") ?? "";
  const event = query.get("event");
  if (!pages.includes(path) || (event !== "view" && event !== "register_click")) {
    return new Response(null, { status: 400 });
  }
  metric(event, path);
  return new Response(null, { status: 204 });
}
