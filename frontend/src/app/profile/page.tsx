import Link from "next/link";
import { Suspense } from "react";
import { BadgeCheck, CalendarDays, Pencil, Plus, Flag } from "lucide-react";
import { Avatar, DataNotice, StatusBadge, secondaryClass, primaryClass } from "@/components/account/account-ui";
import { ListingCard } from "@/components/marketplace/listing-card";
import { backendRequest, getMarketplaceUser } from "@/lib/marketplace-server";
import { listingDate, type ListingResults, type MarketplaceListing } from "@/types/marketplace";
import { isAdminRole } from "@/types/api";

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-7xl px-4 py-7 md:px-6 md:py-9">
          <p className="text-sm text-muted-foreground">Loading profile...</p>
        </main>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}

async function ProfileContent() {
  const user = await getMarketplaceUser();
  if (!user) return null;
  const isAdmin = isAdminRole(user.role);
  const canEditProfile = user.role === "USER";

  const listings: MarketplaceListing[] = [];
  let error = "";
  if (!isAdmin) {
    try {
      let page = 1;
      while (listings.length < 3) {
        const result = await backendRequest<ListingResults>(`/listings/mine?page=${page}&limit=100`, true);
        listings.push(...result.items.filter((listing) => listing.status === "ACTIVE" && listing.category?.isActive !== false));
        if (page >= result.totalPages || !result.items.length) break;
        page++;
      }
    } catch (err) {
      error = err instanceof Error ? err.message : "Unable to load listings.";
    }
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-7 md:px-6 md:py-9">
      <section className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Avatar name={user.displayName} src={user.avatarUrl} large />
          <div className="min-w-0">
            <h1 className="break-words font-serif text-3xl font-bold tracking-tight">{user.displayName}</h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 break-all text-sm text-muted-foreground">
              {user.email}
              {user.isVerified && <span className="inline-flex items-center gap-1 text-primary"><BadgeCheck className="size-4" />Verified member</span>}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1"><CalendarDays className="size-3.5" />Joined {listingDate(user.createdAt)}</span>
              <StatusBadge status={user.status} />
            </div>
          </div>
        </div>
        {canEditProfile && <Link href="/profile/edit" className={secondaryClass}><Pencil className="size-4" />Edit profile</Link>}
      </section>

      {!isAdmin && <section className="mt-7">
        <h2 className="mb-4 font-serif text-xl font-semibold">Active listings</h2>
        {error ? <DataNotice error={error} /> : listings.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {listings.slice(0, 3).map((listing) => <ListingCard key={listing.id} listing={listing} />)}
          </div>
        ) : (
          <div className="rounded-lg border bg-card p-8 text-center">
            <p className="text-sm text-muted-foreground">You have no active listings.</p>
            {!isAdminRole(user.role) && <Link href="/listings/new" className={`${primaryClass} mt-4`}><Plus className="size-4" />Post a listing</Link>}
          </div>
        )}
      </section>}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-xs text-muted-foreground">
        <span className="break-all">User ID: {user.id}</span>
        {!isAdmin && <Link href="/reports/new" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"><Flag className="size-4" />Submit a report</Link>}
      </div>
    </main>
  );
}
