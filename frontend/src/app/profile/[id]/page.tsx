import Link from "next/link";
import { BadgeCheck, Flag } from "lucide-react";
import { Avatar, DataNotice } from "@/components/account/account-ui";
import { ListingCard } from "@/components/marketplace/listing-card";
import { backendRequest, getMarketplaceUser, isResourceId } from "@/lib/marketplace-server";
import { notFound } from "next/navigation";
import type { User } from "@/types/api";
import type { ListingResults, MarketplaceListing } from "@/types/marketplace";

export const instant = false;

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!isResourceId(id)) notFound();

  const [{ currentUser, profile }, listingsResult] = await Promise.all([
    (async () => {
      const currentUser = await getMarketplaceUser();
      const profile = currentUser
        ? await backendRequest<Pick<User, "id" | "displayName" | "avatarUrl">>(`/users/${id}/profile`, true).catch(() => null)
        : null;
      return { currentUser, profile };
    })(),
    (async () => {
      const listings: MarketplaceListing[] = [];
      let page = 1;
      let error = "";
      try {
        while (true) {
          const result = await backendRequest<ListingResults>(`/listings?page=${page}&limit=100&sort=newest`);
          listings.push(...result.items.filter((listing) =>
            listing.status === "ACTIVE" &&
            listing.seller.id === id &&
            listing.category?.isActive !== false
          ));
          if (page >= result.totalPages || result.items.length === 0) break;
          page++;
        }
      } catch (err) {
        error = err instanceof Error ? err.message : "Unable to load listings.";
      }
      return { listings, error };
    })(),
  ]);

  const { listings, error } = listingsResult;
  const displayName = profile?.displayName || listings[0]?.seller.displayName || "Marketplace member";
  const isCurrentUser = currentUser?.id === id;

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-7 md:px-6 md:py-9">
      <section className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Avatar name={displayName} src={profile?.avatarUrl} large />
          <div className="min-w-0">
            <h1 className="break-words font-serif text-3xl font-bold tracking-tight">{displayName}</h1>
            <p className="mt-2 inline-flex items-center gap-1 text-sm text-muted-foreground">
              <BadgeCheck className="size-4 text-primary" />Public marketplace profile
            </p>
            <p className="mt-2 break-all text-xs text-muted-foreground">User ID: {id}</p>
          </div>
        </div>
      </section>

      <section className="mt-7">
        <h2 className="mb-4 font-serif text-xl font-semibold">Active listings</h2>
        {error ? (
          <DataNotice error={error} />
        ) : listings.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {listings.slice(0, 6).map((listing) => <ListingCard key={listing.id} listing={listing} />)}
          </div>
        ) : (
          <div className="rounded-lg border bg-card p-8 text-center">
            <p className="text-sm text-muted-foreground">This member has no active listings.</p>
          </div>
        )}
      </section>

      {!isCurrentUser && currentUser && (
        <div className="mt-7 flex justify-end border-t pt-4">
          <Link href={`/reports/new?reportedUserId=${encodeURIComponent(id)}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
            <Flag className="size-4" />Submit a report
          </Link>
        </div>
      )}
    </main>
  );
}
