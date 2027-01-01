import { backendRequest, getMarketplaceUser } from "./marketplace-server";
import type { ListingResults, MarketplaceListing } from "@/types/marketplace";
import { shortRef, type DealListing, type Offer, type OfferRow, type Transaction, type TransactionRow } from "@/types/deals";

const myOffers = () => backendRequest<OfferRow[]>("/offers/my", true);
const offersFor = (id: string) => backendRequest<OfferRow[]>("/offers/listing/" + id, true);
const myTransactions = () => backendRequest<TransactionRow[]>("/transactions/my", true);

// Read all pages, including reserved and sold items belonging to this seller.
async function ownedListings(filter?: string) {
  const listings = new Map<string, MarketplaceListing>();
  for (let page = 1; ; page++) {
    const data = await backendRequest<ListingResults>(
      "/listings/mine?limit=100&page=" + page, true
    );
    for (const item of data.items) {
      if (!filter || item.id === filter) listings.set(item.id, item);
    }
    if (filter && listings.has(filter)) break;
    if (!data.items.length || page >= data.totalPages) break;
  }
  if (filter && !listings.has(filter)) throw new Error("Listing unavailable");
  return listings;
}

// Limit concurrent reads when a seller has many listings.
async function byListing<T>(ids: string[], read: (id: string) => Promise<T>) {
  const keys = Array.from(new Set(ids));
  const results = new Map<string, T>();
  for (let i = 0; i < keys.length; i += 5) {
    await Promise.all(keys.slice(i, i + 5).map(async (id) => {
      results.set(id, await read(id));
    }));
  }
  return results;
}

function activeListings(ids: string[]) {
  return byListing(ids, (id) =>
    backendRequest<MarketplaceListing>("/listings/" + id).catch(() => null)
  );
}

export async function loadOffers(received: boolean, filter?: string) {
  const user = await getMarketplaceUser();
  if (!user) throw new Error("Login required");

  let rows: OfferRow[];
  let listings: Map<string, DealListing | null>;
  let partial = false;
  if (received) {
    listings = await ownedListings(filter);
    const groups = await byListing([...listings.keys()], (id) => offersFor(id).catch(() => null));
    rows = [];
    for (const group of groups.values()) {
      if (group) rows.push(...group);
      else partial = true;
    }
    rows.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  } else {
    rows = await myOffers();
    listings = await activeListings(rows.filter((row) => row.listing === undefined).map((row) => row.listingId));
  }

  const accepted = rows.some((row) => row.status === "accepted");
  const transactions = accepted ? await myTransactions().catch(() => null) : [];
  const byOffer = new Map(transactions?.map((tx) => [tx.offerId, tx]));
  const offers: Offer[] = rows.map((row) => {
    const tx = byOffer.get(row.id);
    return {
      ...row,
      listing: row.listing ?? listings.get(row.listingId) ?? null,
      buyer: row.buyer ?? { id: row.buyerId, displayName: received ? "Buyer " + shortRef(row.buyerId) : user.displayName },
      transaction: tx ? { ...tx, agreedPrice: tx.agreedPrice ?? row.offeredPrice } : null,
    };
  });
  return { offers, partial: partial || transactions === null };
}

export async function loadTransactions(id?: string): Promise<Transaction[]> {
  const user = await getMarketplaceUser();
  if (!user) throw new Error("Login required");
  const rows = id
    ? [await backendRequest<TransactionRow>("/transactions/" + id, true)]
    : await myTransactions();
  const basicRows = rows.filter((tx) => tx.agreedPrice === undefined);
  const buying = basicRows.filter((tx) => tx.buyerId === user.id);
  const selling = basicRows.filter((tx) => tx.sellerId === user.id);
  const missingListings = rows.filter((tx) => tx.listing === undefined);
  const [sent, mine, active, incoming] = await Promise.all([
    buying.length ? myOffers().catch(() => []) : [],
    missingListings.some((tx) => tx.sellerId === user.id) ? ownedListings().catch(() => new Map<string, MarketplaceListing>()) : new Map<string, MarketplaceListing>(),
    activeListings(missingListings.filter((tx) => tx.buyerId === user.id).map((tx) => tx.listingId)),
    byListing(selling.map((tx) => tx.listingId), (key) => offersFor(key).catch(() => [])),
  ]);
  // Match by offer ID, since a listing can have multiple cancelled transactions.
  const offers = new Map([...sent, ...Array.from(incoming.values()).flat()].map((row) => [row.id, row]));
  return rows.map((tx) => {
    const listing = tx.listing ?? mine.get(tx.listingId) ?? active.get(tx.listingId) ?? null;
    const buyerName = tx.buyerId === user.id ? user.displayName : "Buyer " + shortRef(tx.buyerId);
    const sellerName = tx.sellerId === user.id ? user.displayName :
      listing?.seller.displayName ?? "Seller " + shortRef(tx.sellerId);
    return {
      ...tx,
      agreedPrice: tx.agreedPrice ?? offers.get(tx.offerId)?.offeredPrice ?? null,
      listing,
      buyer: tx.buyer ?? { id: tx.buyerId, displayName: buyerName },
      seller: tx.seller ?? { id: tx.sellerId, displayName: sellerName },
    };
  });
}
