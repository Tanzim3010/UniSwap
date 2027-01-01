import { PageHeader } from "@/components/page-header";
import { AccountTabs } from "@/components/marketplace/account-tabs";
import {
    backendRequest,
} from "@/lib/marketplace-server";
import type { ListingResults, MarketplaceListing } from "@/types/marketplace";
import { MyListingsClient } from "./my-listings-client";

export const instant = false;
export default async function MyListingsPage() {
    let initialListings: MarketplaceListing[] = [];
    let loadError = "";

    try{
        const data = await backendRequest<ListingResults>("/listings/mine?page=1&limit=100&sort=newest",true);
        initialListings = Array.isArray(data.items) ? data.items : [];

    } catch {
        loadError = "Failed to load your listings. Please try again later.";
    }

    return (
      <>
        <PageHeader
          title="My Listings"
          action={<AccountTabs active="listings" />}
          description="Manage your posted items, update availability, and check incoming offers."
        />

        {loadError ? (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            {loadError}
          </div>
        ) : (
          <MyListingsClient initialListings={initialListings} />
        )}
      </>
  );
}