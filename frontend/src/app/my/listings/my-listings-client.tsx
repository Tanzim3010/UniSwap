"use client";

import { useEffect,useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  MessageSquare,
  PackageOpen,
  Pencil,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { ListingImage } from "@/components/marketplace/listing-image";
import { ConditionBadge } from "@/components/marketplace/condition-badge";
import { useToast } from "@/components/toast-provider";
import { apiClient, getApiErrorMessage } from "@/lib/api-client";
import type { ListingStatus } from "@/types/api";
import {
  listingDate,
  listingPrice,
  type ListingResults,
  type MarketplaceListing,
} from "@/types/marketplace";

type FilterTab = "ALL" | ListingStatus;

const statusLabel: Record<ListingStatus, string> = {
  ACTIVE: "Active",
  RESERVED: "Reserved",
  SOLD: "Sold",
};

const statusBadgeClass: Record<ListingStatus, string> = {
  ACTIVE:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  RESERVED:
    "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  SOLD: "bg-muted text-muted-foreground",
};

export function MyListingsClient({
  initialListings,
}: {
  initialListings: MarketplaceListing[];
}) {
  const { showToast } = useToast();

  const [listings, setListings] =useState<MarketplaceListing[]>(initialListings);
  const [activeTab, setActiveTab] = useState<FilterTab>("ALL");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<MarketplaceListing | null>(null);


  useEffect(() => {
    let active = true;

    apiClient
      .get<ListingResults>(
        "/marketplace/listings/mine?page=1&limit=100&sort=newest"
      )
      .then((res) => {
        if (active && Array.isArray(res.data?.items)) {
          setListings(res.data.items);
        }
      })
      .catch(() => {
      });

    return () => {
      active = false;
    };
  }, []);

  const counts = {
    ALL: listings.length,
    ACTIVE: listings.filter((item) => item.status === "ACTIVE").length,
    RESERVED: listings.filter((item) => item.status === "RESERVED").length,
    SOLD: listings.filter((item) => item.status === "SOLD").length,
  };

  const filtered =
    activeTab === "ALL"
      ? listings
      : listings.filter((item) => item.status === activeTab);

  async function handleStatusChange(
    listing: MarketplaceListing,
    nextStatus: ListingStatus
  ) {
    setError("");
    setBusyId(listing.id);

    try {
      const res = await apiClient.patch<MarketplaceListing>(
        `/marketplace/listings/${listing.id}`,
        { status: nextStatus }
      );

      setListings((prev) =>
        prev.map((item) => (item.id === listing.id ? res.data : item))
      );
      showToast(
        nextStatus === "SOLD"
          ? "Listing marked as sold."
          : "Listing is active again."
      );
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not update listing status."));
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;

    const target = deleteTarget;
    setError("");
    setBusyId(target.id);

    try {
      await apiClient.delete(`/marketplace/listings/${target.id}`);
      setListings((prev) => prev.filter((item) => item.id !== target.id));
      setDeleteTarget(null);
      showToast("Listing deleted.");
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not delete listing."));
      setDeleteTarget(null);
    } finally {
      setBusyId(null);
    }
  }

  const tabs: { key: FilterTab; label: string }[] = [
    { key: "ALL", label: "All" },
    { key: "ACTIVE", label: "Active" },
    { key: "RESERVED", label: "Reserved" },
    { key: "SOLD", label: "Sold" },
  ];

  if (listings.length === 0) {
    return (
      <div className="mt-8 flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card px-6 py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <PackageOpen className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-serif text-xl font-bold text-foreground">
          No listings posted yet
        </h2>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Have a textbook, calculator, or lab item you don&apos;t need anymore?
          List it for fellow AIUB students.
        </p>
        <Link
          href="/listings/new"
          className="mt-5 inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          Post your first listing
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-6">
      {/* Status filter tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-4">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                isActive
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:bg-muted"
              }`}
            >
              {tab.label}
              <span
                className={`text-xs ${
                  isActive
                    ? "text-primary-foreground/80"
                    : "text-muted-foreground"
                }`}
              >
                {counts[tab.key]}
              </span>
            </button>
          );
        })}
      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {error}
        </p>
      )}

      {filtered.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-border bg-card px-6 py-12 text-center">
          <p className="text-sm text-muted-foreground">
            No {statusLabel[activeTab as ListingStatus]?.toLowerCase()} listings
            right now.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {filtered.map((listing) => {
            const isBusy = busyId === listing.id;

            return (
              <div
                key={listing.id}
                className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-center"
              >
                {/* Thumbnail */}
                <div className="w-full shrink-0 sm:w-40">
                  <ListingImage
                    src={listing.imageUrls?.[0]}
                    alt={listing.title}
                    className="aspect-[4/3] w-full rounded-md border border-border"
                  />
                </div>

                {/* Details */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-sm px-2 py-0.5 text-[11px] font-semibold ${statusBadgeClass[listing.status]}`}
                    >
                      {statusLabel[listing.status]}
                    </span>
                    <ConditionBadge
                      condition={listing.condition}
                      className="rounded-sm px-2 py-0.5 text-[11px] font-semibold"
                    />
                    <span className="text-xs text-muted-foreground">
                      {listing.category?.name}
                    </span>
                  </div>

                  {listing.status === "ACTIVE" ? (
                    <Link
                      href={`/listings/${listing.id}`}
                      className="mt-2 block truncate font-serif text-lg font-bold text-foreground hover:text-primary hover:underline"
                    >
                      {listing.title}
                    </Link>
                  ) : (
                    <h2 className="mt-2 truncate font-serif text-lg font-bold text-foreground">
                      {listing.title}
                    </h2>
                  )}

                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                    <span className="font-semibold text-foreground">
                      {listingPrice(listing.price)}
                    </span>
                    {listing.location && (
                      <span className="text-muted-foreground">
                        {listing.location}
                      </span>
                    )}
                    <span className="text-xs text-muted-foreground">
                      Posted {listingDate(listing.createdAt)}
                    </span>
                  </div>

                  {listing.status === "RESERVED" && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Reserved for an accepted offer — manage handoff from My
                      Transactions.
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:flex-col sm:items-stretch lg:flex-row lg:items-center">
                  <Link
                    href={`/my/offers/received?listingId=${listing.id}`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    Offers
                  </Link>

                  <Link
                    href={`/listings/${listing.id}/edit`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Link>

                  {listing.status === "ACTIVE" && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleStatusChange(listing, "SOLD")}
                      className="inline-flex items-center justify-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted disabled:opacity-50 cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {isBusy ? "Saving..." : "Mark sold"}
                    </button>
                  )}

                  {listing.status === "SOLD" && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleStatusChange(listing, "ACTIVE")}
                      className="inline-flex items-center justify-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted disabled:opacity-50 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      {isBusy ? "Saving..." : "Relist"}
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => setDeleteTarget(listing)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-1.5 text-xs font-medium text-destructive hover:opacity-90 disabled:opacity-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-listing-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-sm rounded-lg border border-border bg-card p-6 shadow-lg">
            <h3
              id="delete-listing-title"
              className="font-serif text-lg font-bold text-foreground"
            >
              Delete listing?
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              &ldquo;{deleteTarget.title}&rdquo; will be removed from your
              listings and hidden from the marketplace.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={busyId === deleteTarget.id}
                onClick={() => setDeleteTarget(null)}
                className="rounded-md border border-border bg-background px-3.5 py-2 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyId === deleteTarget.id}
                onClick={handleConfirmDelete}
                className="rounded-md bg-destructive px-3.5 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                {busyId === deleteTarget.id ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}