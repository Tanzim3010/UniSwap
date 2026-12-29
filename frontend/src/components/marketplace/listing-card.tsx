import Link from "next/link";
import { ListingImage } from "@/components/marketplace/listing-image";
import { conditionLabel } from "@/types/api";
import { listingPrice, type MarketplaceListing } from "@/types/marketplace";

const conditionBadgeClass = {
  NEW: "bg-sky-100 text-sky-800",
  LIKE_NEW: "bg-teal-100 text-teal-800",
  GOOD: "bg-green-100 text-green-800",
  FAIR: "bg-rose-100 text-rose-800",
} as const;

export function ListingCard({ listing }: { listing: MarketplaceListing }) {
  return (
    <Link href={`/listings/${listing.id}`} className="group flex min-w-0 flex-col overflow-hidden rounded-lg border bg-card transition-colors hover:border-primary">
      <ListingImage src={listing.imageUrls?.[0]} alt={listing.title} className="aspect-[4/3] w-full" />
      <div className="flex flex-1 flex-col gap-2 p-3.5">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className={`shrink-0 rounded-sm px-1.5 py-0.5 font-semibold ${conditionBadgeClass[listing.condition]}`}>{conditionLabel(listing.condition)}</span>
          <span className="truncate text-muted-foreground">{listing.category?.name}</span>
        </div>
        <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 group-hover:text-primary">{listing.title}</h3>
        <div className="mt-auto flex items-center justify-between gap-2">
          <span className="font-serif text-lg font-bold text-foreground">{listingPrice(listing.price)}</span>
          {listing.location && <span className="max-w-[50%] truncate text-xs text-muted-foreground">{listing.location}</span>}
        </div>
      </div>
    </Link>
  );
}
