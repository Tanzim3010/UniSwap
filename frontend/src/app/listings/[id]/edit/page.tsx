import Link from "next/link";
import { ListingForm } from "@/components/marketplace/listing-form";
import { PageHeader } from "@/components/page-header";
import { backendRequest, findOwnedListing, getMarketplaceUser } from "@/lib/marketplace-server";
import type { Category } from "@/types/api";
import type { MarketplaceListing } from "@/types/marketplace";

export default async function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getMarketplaceUser();
  const editPath = `/listings/${encodeURIComponent(id)}/edit`;
  let categories: Category[] = [];
  let listing: MarketplaceListing | null = null;
  let error = "";

  if (user) {
    try {
      [listing, categories] = await Promise.all([findOwnedListing(id), backendRequest<Category[]>("/categories")]);
      if (!listing) error = "This listing was not found in your listings.";
      else if (!categories.length) error = "No active categories are available.";
    } catch (err) {
      error = err instanceof Error ? err.message : "Unable to load the listing.";
    }
  }

  if (!user || error || !listing) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-9 md:px-6">
        <PageHeader title="Edit listing" />
        <div className="mt-6 rounded-lg border bg-card p-6 text-sm">
          <p>{user ? (error || "Listing not found.") : "Log in to edit your listing."}</p>
          <Link href={user ? "/listings" : `/login?next=${encodeURIComponent(editPath)}`}
            className="mt-3 inline-block font-semibold text-primary underline">{user ? "Back to listings" : "Log in"}</Link>
        </div>
      </main>
    );
  }

  return <ListingForm categories={categories} listing={listing} />;
}
