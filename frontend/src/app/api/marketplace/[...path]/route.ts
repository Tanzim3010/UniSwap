import { NextRequest, NextResponse } from "next/server";
import { ACCESS_COOKIE, getMarketplaceApiBaseUrl } from "@/lib/marketplace-server";

type RouteContext = { params: Promise<{ path: string[] }> };

const UUID = "[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}";
const detail = new RegExp(`^/listings/${UUID}$`);
const report = new RegExp(`^/listings/${UUID}/reports$`);
const offerAction = new RegExp(`^/offers/${UUID}/(?:accept|reject|withdraw)$`);
const transactionAction = new RegExp(`^/transactions/${UUID}/(?:complete|cancel)$`);
const userReport = new RegExp(`^/users/${UUID}/reports$`);
const adminUsers = /^\/admin\/users$/;
const adminListings = /^\/admin\/listings$/;
const adminCategories = /^\/admin\/categories$/;
const categoryDetail = new RegExp(`^/categories/${UUID}$`);
const adminUserDetail = new RegExp(`^/admin/users/${UUID}$`);
const adminUserAction = new RegExp(`^/admin/users/${UUID}/(?:activate|suspend)$`);
const adminReports = /^\/admin\/reports$/;
const adminReportDetail = new RegExp(`^/admin/reports/${UUID}$`);
const adminReportResolve = new RegExp(`^/admin/reports/${UUID}/resolve$`);
const adminListing = new RegExp(`^/admin/listings/${UUID}$`);


async function forward(request: NextRequest, { params }: RouteContext) {
  const { path } = await params;
  const endpoint = "/" + path.join("/");
  const method = request.method;

  const isPublic = method === "GET" &&
    (endpoint === "/categories" || endpoint === "/listings" || detail.test(endpoint));

  const isProtected =
    (method === "GET" && (
      endpoint === "/users/me" ||
      endpoint === "/listings/mine" ||
      adminListings.test(endpoint) ||
      adminCategories.test(endpoint) ||
      adminUsers.test(endpoint) ||
      adminUserDetail.test(endpoint) ||
      adminReports.test(endpoint) ||
      adminReportDetail.test(endpoint)
    )) ||
    (method === "POST" && (endpoint === "/listings" || endpoint === "/categories" || endpoint === "/offers" || report.test(endpoint) || userReport.test(endpoint))) ||
    (method === "PATCH" && (
      detail.test(endpoint) ||
      categoryDetail.test(endpoint) ||
      adminUserAction.test(endpoint) ||
      adminReportResolve.test(endpoint) ||
      offerAction.test(endpoint) ||
      transactionAction.test(endpoint)
    )) ||
    (method === "DELETE" && (detail.test(endpoint) || adminListing.test(endpoint)));

  if (!isPublic && !isProtected) {
    return NextResponse.json({ message: "Endpoint not found." }, { status: 404 });
  }

 
  if (method !== "GET") {
    const origin = request.headers.get("origin");
    if (origin) {
      try {
        const originUrl = new URL(origin);
        const sameHost = originUrl.host === request.headers.get("host");
        if (!sameHost && origin !== request.nextUrl.origin) {
          return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
        }
      } catch {
        return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
      }
    }
    if (request.headers.get("sec-fetch-site") === "cross-site") {
      return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
    }
  }

  const headers = new Headers({ Accept: "application/json" });
  if (isProtected) {
    const token = request.cookies.get(ACCESS_COOKIE)?.value;
    if (!token) return NextResponse.json({ message: "Please log in to continue." }, { status: 401 });
    headers.set("Authorization", `Bearer ${token}`);
  }

  let body: string | undefined;
  if (method === "POST" || method === "PATCH") {
    if (!request.headers.get("content-type")?.startsWith("application/json")) {
      return NextResponse.json({ message: "JSON request required." }, { status: 415 });
    }
    body = await request.text();
    headers.set("Content-Type", "application/json");
  }

  try {
    const response = await fetch(`${getMarketplaceApiBaseUrl()}${endpoint}${request.nextUrl.search}`, {
      method, headers, body, cache: "no-store", signal: AbortSignal.timeout(15000),
    });
    const payload = await response.text();
    return new NextResponse(payload || null, {
      status: response.status,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json({ message: "Unable to connect to the marketplace API." }, { status: 502 });
  }
}

export const GET = forward;
export const POST = forward;
export const PATCH = forward;
export const DELETE = forward;
