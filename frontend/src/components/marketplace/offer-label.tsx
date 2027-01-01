"use client";

import { useSyncExternalStore } from "react";
import type { MarketplaceListing } from "@/types/marketplace";

// Once reserved, an item is no longer visible through GET /listings/:id.
// Save only public display text. Status, permissions and price always come from the API.
type Labels = { title: string; seller: string; category: string; location: string };
const key = (id: string) => "uniswap:offer-label:" + id;

export function rememberOffer(id: string, listing: MarketplaceListing) {
  const labels: Labels = {
    title: listing.title, seller: listing.seller.displayName,
    category: listing.category.name, location: listing.location ?? "",
  };
  try {
    localStorage.setItem(key(id), JSON.stringify(labels));
  } catch {
    // Offers still work if storage is disabled.
  }
}

function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  return () => window.removeEventListener("storage", update);
}

type Props = { offerId: string; field: keyof Labels; fallback: string };

export function OfferLabel({ offerId, field, fallback }: Props) {
  return useSyncExternalStore(subscribe, () => {
    try {
      const value = JSON.parse(localStorage.getItem(key(offerId)) ?? "{}")[field];
      if (typeof value === "string" && value.trim()) return value;
    } catch {
      // Use the API reference for older offers or other browsers.
    }
    return fallback;
  }, () => fallback);
}
