import type { Category, ListingCondition, ListingStatus, PaginatedResponse } from "@/types/api";

// Matches the actual listings.service.ts response.
export interface MarketplaceListing {
  id: string;
  title: string;
  description: string | null;
  price: number | null;
  condition: ListingCondition;
  status: ListingStatus;
  imageUrls: string[];
  location: string | null;
  category: Category;
  seller: { id: string; displayName: string };
  createdAt: string;
  updatedAt: string;
}

export interface ListingInput {
  title: string;
  description: string;
  price: number;
  condition: ListingCondition;
  categoryId: string;
  location: string | null;
  imageUrls?: string[];
  status?: ListingStatus;
}

export type ListingResults = PaginatedResponse<MarketplaceListing>;
export type ListingSort = "newest" | "price_asc" | "price_desc";

export const CONDITIONS: ListingCondition[] = ["NEW", "LIKE_NEW", "GOOD", "FAIR"];
export const STATUSES: ListingStatus[] = ["ACTIVE", "RESERVED", "SOLD"];

export function isImageUrl(value: string) {
  try {
    const url = new URL(value);
    return /^https?:\/\//i.test(value) && ["http:", "https:"].includes(url.protocol) &&
      !url.username && !url.password && !/\s/.test(value);
  } catch {
    return false;
  }
}

export function listingDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("en-GB", {
    day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka",
  });
}

export function listingPrice(value: number | null) {
  return value === null ? "Price not set" : `৳ ${value.toLocaleString("en-BD", { maximumFractionDigits: 2 })}`;
}

export function errorMessage(payload: unknown, fallback: string) {
  if (!payload || typeof payload !== "object") return fallback;
  const error = payload as { message?: unknown; details?: { property?: string; messages?: string[] }[] };
  if (Array.isArray(error.details)) {
    const details = error.details.flatMap((detail) => detail.messages ?? []);
    if (details.length) return details.join(" ");
  }
  if (Array.isArray(error.message)) return error.message.join(" ");
  return typeof error.message === "string" ? error.message : fallback;
}
