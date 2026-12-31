import Link from "next/link";
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { ListingCard } from "@/components/marketplace/listing-card";
import { SortSelect } from "./sort-select";
import { backendRequest } from "@/lib/marketplace-server";
import { conditionLabel, type Category, type ListingCondition } from "@/types/api";
import { CONDITIONS, type ListingResults, type MarketplaceListing, type ListingSort } from "@/types/marketplace";

type SearchParams = Record<string, string | string[] | undefined>;
const LIMIT = 6;
const inputClass = "h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring";

export const instant = false;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

async function getListings(query: URLSearchParams, page: number, conditions: ListingCondition[]) {
  if (!conditions.length) {
    query.set("page", String(page));
    query.set("limit", String(LIMIT));
    return backendRequest<ListingResults>(`/listings?${query}`);
  }

  // Condition is not supported by the backend query DTO.
  // Filter the full matched result, not just one page, to keep the count accurate.
  const matches: MarketplaceListing[] = [];
  query.set("limit", "100");
  let current = 1;
  while (true) {
    query.set("page", String(current));
    const result = await backendRequest<ListingResults>(`/listings?${query}`);
    matches.push(...result.items.filter((item) => conditions.includes(item.condition)));
    if (current >= result.totalPages || result.items.length === 0) break;
    current++;
  }
  return {
    items: matches.slice((page - 1) * LIMIT, page * LIMIT),
    total: matches.length,
    page,
    limit: LIMIT,
    totalPages: Math.ceil(matches.length / LIMIT),
  };
}

export default async function ListingsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const search = first(params.search).trim().slice(0, 120);
  const categoryId = first(params.categoryId);
  const minPrice = first(params.minPrice);
  const maxPrice = first(params.maxPrice);
  const sortValue = first(params.sort);
  const sort: ListingSort = sortValue === "price_asc" || sortValue === "price_desc" ? sortValue : "newest";
  const rawConditions = Array.isArray(params.condition) ? params.condition : [params.condition];
  const conditions = CONDITIONS.filter((condition) => rawConditions.includes(condition));
  const page = Math.max(1, Math.min(100000, Math.floor(Number(first(params.page)) || 1)));

  const query = new URLSearchParams({ sort });
  if (search) query.set("search", search);
  if (categoryId) query.set("categoryId", categoryId);
  if (minPrice) query.set("minPrice", minPrice);
  if (maxPrice) query.set("maxPrice", maxPrice);

  function pageLink(nextPage: number) {
    const next = new URLSearchParams({ sort, page: String(nextPage) });
    if (search) next.set("search", search);
    if (categoryId) next.set("categoryId", categoryId);
    if (minPrice) next.set("minPrice", minPrice);
    if (maxPrice) next.set("maxPrice", maxPrice);
    conditions.forEach((condition) => next.append("condition", condition));
    return `/listings?${next}`;
  }

  function categoryLink(nextCategoryId: string) {
    const next = new URLSearchParams({ sort });
    if (search) next.set("search", search);
    if (nextCategoryId) next.set("categoryId", nextCategoryId);
    if (minPrice) next.set("minPrice", minPrice);
    if (maxPrice) next.set("maxPrice", maxPrice);
    conditions.forEach((condition) => next.append("condition", condition));
    return `/listings?${next}`;
  }

  let results: ListingResults | null = null;
  let error = "";
  const categoriesPromise = backendRequest<Category[]>("/categories")
    .then((categories) => ({ categories, categoryError: "" }))
    .catch(() => ({ categories: [] as Category[], categoryError: "Categories could not be loaded." }));

  try {
    if ([minPrice, maxPrice].some((value) => value && !/^\d+(\.\d{1,2})?$/.test(value))) {
      throw new Error("Enter a valid non-negative price with up to two decimal places.");
    }
    if (minPrice && maxPrice && Number(minPrice) > Number(maxPrice)) {
      throw new Error("Minimum price cannot be greater than maximum price.");
    }
    results = await getListings(query, page, conditions);
  } catch (err) {
    error = err instanceof Error ? err.message : "Unable to load listings.";
  }

  const { categories, categoryError } = await categoriesPromise;

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-7 md:px-6 md:py-9">
      <form action="/listings" method="get" key={pageLink(page)}>
        <PageHeader title="Browse Listings" description={
          results ? `${results.total} listing${results.total === 1 ? "" : "s"} found on campus` : "Find what you need on campus."
        } action={
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 sm:flex">
            <div className="relative min-w-0 sm:w-56 sm:flex-none">
              <Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
              <input name="search" defaultValue={search} maxLength={120} placeholder="Search listings..."
                aria-label="Search listings" className={`${inputClass} pl-9`} />
            </div>
            <SortSelect sort={sort} />
            <button type="submit" aria-label="Search and apply filters" className="col-start-2 row-start-1 inline-flex h-10 items-center justify-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:opacity-90">
              <Search className="size-4" />
            </button>
          </div>
        } />

        <nav aria-label="Listing categories" className="-mx-4 mt-5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
          <div className="flex w-max min-w-full gap-2">
            <Link href={categoryLink("")} aria-current={!categoryId ? "page" : undefined}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${!categoryId ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:border-primary hover:text-primary"}`}>
              All Categories
            </Link>
            {categories.map((category) => (
              <Link key={category.id} href={categoryLink(category.id)} aria-current={categoryId === category.id ? "page" : undefined}
                className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${categoryId === category.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:border-primary hover:text-primary"}`}>
                {category.name}
              </Link>
            ))}
          </div>
          {categoryError && <p className="mt-2 text-xs text-destructive">{categoryError}</p>}
        </nav>

        <div className="mt-6 grid items-start gap-5 lg:grid-cols-[240px_minmax(0,1fr)]">
          <input id="mobile-filters" type="checkbox" className="peer sr-only lg:hidden" />
          <label htmlFor="mobile-filters" className="flex cursor-pointer items-center justify-center gap-2 rounded-md border bg-card px-3 py-2 text-sm font-medium peer-focus-visible:outline-2 peer-focus-visible:outline-ring lg:hidden">
            <SlidersHorizontal className="size-4" /> Filters
          </label>
          <aside className="hidden rounded-lg border bg-card p-4 peer-checked:block lg:block">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-semibold"><SlidersHorizontal className="size-4" /> Filters</h2>
              <Link href="/listings" className="text-xs font-medium text-primary hover:underline">Clear all</Link>
            </div>

            <fieldset className="mt-5 space-y-2.5">
              <legend className="sr-only">Condition</legend>
              <p className="text-xs font-semibold">Condition</p>
              {CONDITIONS.map((condition) => (
                <label key={condition} className="flex cursor-pointer items-center gap-2 text-sm">
                  <input className="accent-primary" type="checkbox" name="condition" value={condition} defaultChecked={conditions.includes(condition)} />
                  {conditionLabel(condition)}
                </label>
              ))}
            </fieldset>

            <fieldset className="mt-5 border-t pt-4">
              <legend className="sr-only">Price range</legend>
              <p className="mb-2 text-xs font-semibold">Price range (৳)</p>
              <div className="grid grid-cols-2 gap-2">
                <input name="minPrice" type="number" min="0" step="0.01" defaultValue={minPrice} placeholder="Min" aria-label="Minimum price" className={`${inputClass} [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`} />
                <input name="maxPrice" type="number" min="0" step="0.01" defaultValue={maxPrice} placeholder="Max" aria-label="Maximum price" className={`${inputClass} [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`} />
              </div>
            </fieldset>

            <button type="submit" className="mt-5 w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90">Apply filters</button>
          </aside>

          <section aria-label="Listing results">
            {error ? (
              <div role="alert" className="rounded-lg border border-destructive/30 bg-card p-6 text-sm text-destructive">
                {error}
                <Link href={pageLink(page)} className="ml-2 font-semibold underline">Try again</Link>
              </div>
            ) : results && results.items.length ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
                {results.items.map((listing) => <ListingCard key={listing.id} listing={listing} />)}
              </div>
            ) : (
              <div className="rounded-lg border bg-card p-10 text-center">
                <h2 className="font-serif text-xl font-semibold">No listings found</h2>
                <p className="mt-2 text-sm text-muted-foreground">Try a different search or clear your filters.</p>
                <Link href="/listings" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">Clear filters</Link>
              </div>
            )}

            {results && (results.totalPages > 1 || page > 1) && (
              <div className="mt-6 flex items-center justify-between gap-3 text-sm">
                <span className="text-muted-foreground">Page {page} of {Math.max(results.totalPages, 1)}</span>
                <div className="flex gap-2">
                  {page > 1 && <Link href={pageLink(page - 1)} className="inline-flex items-center gap-1 rounded-md border bg-card px-3 py-2"><ChevronLeft className="size-4" /> Previous</Link>}
                  {page < results.totalPages && <Link href={pageLink(page + 1)} className="inline-flex items-center gap-1 rounded-md border bg-card px-3 py-2">Next <ChevronRight className="size-4" /></Link>}
                </div>
              </div>
            )}
          </section>
        </div>
      </form>
    </main>
  );
}
