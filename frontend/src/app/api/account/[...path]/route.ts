import { NextRequest, NextResponse } from "next/server";
import { ACCESS_COOKIE } from "@/lib/auth-server";
import { getMarketplaceApiBaseUrl } from "@/lib/marketplace-server";

type RouteContext = { params: Promise<{ path: string[] }> };

const UUID = "[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}";
const reportDetail = new RegExp(`^/admin/reports/${UUID}$`);
const reportResolve = new RegExp(`^/admin/reports/${UUID}/resolve$`);
const userDetail = new RegExp(`^/admin/users/${UUID}$`);
const userAction = new RegExp(`^/admin/users/${UUID}/(suspend|activate)$`);

async function forward(request: NextRequest, { params }: RouteContext) {
  const endpoint = "/" + (await params).path.join("/");
  const method = request.method;
  const allowed =
    (method === "GET" && (["/users/me", "/admin/reports", "/admin/users", "/admin/statistics"].includes(endpoint) || reportDetail.test(endpoint) || userDetail.test(endpoint))) ||
    (method === "POST" && endpoint === "/reports") ||
    (method === "PATCH" && (endpoint === "/users/me" || reportResolve.test(endpoint) || userAction.test(endpoint)));

  if (!allowed) return NextResponse.json({ message: "Endpoint not found." }, { status: 404 });

  if (method !== "GET") {
    const origin = request.headers.get("origin");
    if (request.headers.get("sec-fetch-site") === "cross-site") {
      return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
    }
    if (origin) {
      try {
        if (new URL(origin).host !== request.headers.get("host") && origin !== request.nextUrl.origin) {
          return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
        }
      } catch {
        return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
      }
    }
  }

  const token = request.cookies.get(ACCESS_COOKIE)?.value;
  if (!token) return NextResponse.json({ message: "Please log in to continue." }, { status: 401 });
  const headers = new Headers({ Accept: "application/json", Authorization: `Bearer ${token}` });
  let body: string | undefined;

  if (method !== "GET") {
    if (!request.headers.get("content-type")?.startsWith("application/json")) {
      return NextResponse.json({ message: "JSON request required." }, { status: 415 });
    }
    body = await request.text();
    headers.set("Content-Type", "application/json");
  }

  try {
    const response = await fetch(`${getMarketplaceApiBaseUrl()}${endpoint}`, {
      method, headers, body, cache: "no-store", signal: AbortSignal.timeout(15000),
    });
    const payload = await response.text();
    return new NextResponse(payload || null, {
      status: response.status,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json({ message: "Unable to connect to the local NestJS API. Check API_BASE_URL and the backend server." }, { status: 502 });
  }
}

export const GET = forward;
export const POST = forward;
export const PATCH = forward;
