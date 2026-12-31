import Link from "next/link";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { PageHeader } from "@/components/page-header";
import { Plus } from "lucide-react";
import {
    backendRequest,
    getMarketplaceUser,
} from "@/lib/marketplace-server";
import type { ListingResults, MarketplaceListing } from "@/types/marketplace";
import { MyListingsClient } from "./my-listings-client";

export const instant = false;
export default async function MyListingsPage() {
    const user = await getMarketplaceUser();
    if (!user) {
        redirect("/login");
    }

    let initialListings: MarketplaceListing[] = [];
    let loadError = "";

    try{
        const data = await backendRequest<ListingResults>("/listings/mine?page=1&limit=100&sort=newest",true);
        initialListings = Array.isArray(data.items) ? data.items : [];

    } catch (error) {
        loadError = "Failed to load your listings. Please try again later.";
    }

    return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar user={user} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <PageHeader
          title="My Listings"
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
      </main>

      <Footer />
    </div>
  );
}