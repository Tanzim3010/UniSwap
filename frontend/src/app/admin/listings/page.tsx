import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { backendRequest } from "@/lib/marketplace-server";
import {
  conditionLabel,
  type ListingStatus,
} from "@/types/api";
import {
  listingDate,
  listingPrice,
  type ListingResults,
} from "@/types/marketplace";

export const instant = false;

const statusLabels: Record<ListingStatus, string> = {
  ACTIVE: "Active",
  RESERVED: "Reserved",
  SOLD: "Sold",
};

function pageHref(page: number, search: string) {
  const params = new URLSearchParams({ page: String(page) });
  if (search) params.set("search", search);
  return `/admin/listings?${params}`;
}

export default async function AdminListingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const rawPage = Array.isArray(params.page) ? params.page[0] : params.page;
  const rawSearch = Array.isArray(params.search) ? params.search[0] : params.search;
  const page = Math.max(1, Math.floor(Number(rawPage) || 1));
  const search = (rawSearch ?? "").trim().slice(0, 120);
  const query = new URLSearchParams({ page: String(page), limit: "100" });
  if (search) query.set("search", search);

  let results: ListingResults | null = null;
  let error = "";
  try {
    results = await backendRequest<ListingResults>(
      `/admin/listings?${query}`,
      true,
    );
  } catch (err) {
    error = err instanceof Error ? err.message : "Could not load listings.";
  }

  return (
    <section>
      <PageHeader
        title="Listings"
        description={
          results
            ? `${results.total} listing${results.total === 1 ? "" : "s"} across all statuses`
            : "Review marketplace listings."
        }
      />
      <form action="/admin/listings" className="mt-6 flex max-w-lg gap-2">
        <input
          type="search"
          name="search"
          defaultValue={search}
          maxLength={120}
          placeholder="Search title or description..."
          aria-label="Search listings"
          className="h-10 min-w-0 flex-1 rounded-md border border-input bg-card px-3 text-sm"
        />
        <button
          type="submit"
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Search
        </button>
      </form>

      {error ? (
        <p role="alert" className="mt-5 rounded-md border border-destructive/30 p-4 text-sm text-destructive">
          {error}
        </p>
      ) : results?.items.length ? (
        <>
          <div className="mt-5 overflow-x-auto rounded-lg border border-border bg-card">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Listing</th>
                  <th className="px-4 py-3 font-medium">Seller</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Condition</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {results.items.map((listing) => (
                  <tr key={listing.id}>
                    <td className="max-w-72 px-4 py-3">
                      <p className="break-words font-medium">{listing.title}</p>
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                        {listing.description || "No description"}
                      </p>
                    </td>
                    <td className="px-4 py-3">{listing.seller.displayName}</td>
                    <td className="px-4 py-3">{listing.category.name}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {listingPrice(listing.price)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {conditionLabel(listing.condition)}
                    </td>
                    <td className="px-4 py-3">{statusLabels[listing.status]}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                      {listingDate(listing.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {results.totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                Page {results.page} of {results.totalPages}
              </span>
              <div className="flex gap-2">
                {results.page > 1 && (
                  <Link className="rounded-md border px-3 py-2" href={pageHref(results.page - 1, search)}>
                    Previous
                  </Link>
                )}
                {results.page < results.totalPages && (
                  <Link className="rounded-md border px-3 py-2" href={pageHref(results.page + 1, search)}>
                    Next
                  </Link>
                )}
              </div>
            </div>
          )}
        </>
      ) : (
        <p className="mt-5 rounded-lg border bg-card p-8 text-center text-sm text-muted-foreground">
          No listings found.
        </p>
      )}
    </section>
  );
}
