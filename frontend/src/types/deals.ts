import type { OfferStatus, TransactionStatus } from "@/types/api";
import type { MarketplaceListing } from "@/types/marketplace";

type Participant = { id: string; displayName: string; email?: string };
export type DealListing = Pick<MarketplaceListing, "id" | "title" | "condition" | "price" | "status" | "imageUrls" | "location"> & {
  category: Pick<MarketplaceListing["category"], "name" | "isActive">;
  seller: Participant;
};
export interface OfferRow {
  id: string;
  listingId: string;
  buyerId: string;
  status: OfferStatus;
  offeredPrice: string | null;
  message: string | null;
  buyer?: Participant;
  listing?: DealListing | null;
  canWithdraw?: boolean;
  createdAt: string;
}

export interface TransactionRow {
  id: string;
  offerId: string;
  listingId: string;
  buyerId: string;
  sellerId: string;
  status: TransactionStatus;
  createdAt: string;
  completedAt: string | null;
  cancelledAt: string | null;
  agreedPrice?: string | null;
  buyerEmail?: string;
  listing?: DealListing | null;
  buyer?: Participant;
  seller?: Participant;
}

export interface Transaction extends TransactionRow {
  agreedPrice: string | null;
  listing: DealListing | null;
  buyer: Participant;
  seller: Participant;
}

export interface Offer extends OfferRow {
  buyer: Participant;
  listing: DealListing | null;
  transaction: (TransactionRow & { agreedPrice: string | null }) | null;
}

export function transactionCode(id: string) {
  return "TXN-" + id.slice(0, 8).toUpperCase();
}

export function shortRef(id: string) {
  return "#" + id.slice(0, 8).toUpperCase();
}
