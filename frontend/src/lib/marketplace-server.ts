import { cache } from "react";
import { cookies } from "next/headers";
import { errorMessage, type ListingResults, type MarketplaceListing } from "@/types/marketplace";
import type { User } from "@/types/api";

export function isResourceId(value: unknown): value is string {
  return typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export const ACCESS_COOKIE = "uniswap_access_token";


export function getMarketplaceApiBaseUrl() {
  const address = process.env.API_BASE_URL?.trim() || "http://127.0.0.1:5001";
  const url = new URL(address);

  if (!["http:", "https:"].includes(url.protocol) ||
      !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) ||
      url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
    throw new Error("Set API_BASE_URL to your local NestJS origin, e.g. http://127.0.0.1:5001.");
  }

  return url.origin;
}

export async function backendRequest<T>(path: string, authenticated = false): Promise<T> {
  const headers = new Headers({ Accept: "application/json" });
  if (authenticated) {
    const token = (await cookies()).get(ACCESS_COOKIE)?.value;
    if (!token) throw new Error("Please log in to continue.");
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${getMarketplaceApiBaseUrl()}${path}`, {
    headers,
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  const payload = await response.json().catch(() => null);

  if (!response.ok) throw new Error(errorMessage(payload, `Request failed (${response.status}).`));
  return payload as T;
}

export const getMarketplaceUser = cache(async (): Promise<User | null> => {
  try {
    if (!(await cookies()).get(ACCESS_COOKIE)?.value) return null;
    return await backendRequest<User>("/users/me", true);
  } catch {
    return null;
  }
});


export async function findOwnedListing(id: string): Promise<MarketplaceListing | null> {
  let page = 1;
  while (true) {
    const results = await backendRequest<ListingResults>(`/listings/mine?page=${page}&limit=100`, true);
    const listing = results.items.find((item) => item.id === id);
    if (listing) return listing;
    if (page >= results.totalPages || results.items.length === 0) return null;
    page++;
  }
}
