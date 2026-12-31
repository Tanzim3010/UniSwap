import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Handshake,
  PackageOpen,
  Search,
  ShieldCheck,
  Tag,
} from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { ListingCard } from "@/components/marketplace/listing-card";
import { getApiBaseUrl } from "@/lib/auth-server";
import { getCurrentUser } from "@/lib/session-server";
import { isAdminRole, type Category } from "@/types/api";
import type { MarketplaceListing } from "@/types/marketplace";

export const instant = false;

interface ListingsResponse {
  items: MarketplaceListing[];
}

async function getCategories(): Promise<Category[]> {
  try {
    const res = await fetch(`${getApiBaseUrl()}/categories`, {
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      return [];
    }

    const data = (await res.json()) as Category[];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

async function getLatestListings(): Promise<MarketplaceListing[]> {
  try {
    const res = await fetch(
      `${getApiBaseUrl()}/listings?page=1&limit=8&sort=newest`,
      {
        next: { revalidate: 60 },
      }
    );

    if (!res.ok) {
      return [];
    }

    const data = (await res.json()) as ListingsResponse;
    return Array.isArray(data?.items) ? data.items : [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const [user, categories, listings] = await Promise.all([
    getCurrentUser(),
    getCategories(),
    getLatestListings(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar user={user} />

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-border bg-card">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Left column: copy + search + CTAs */}
              <div className="lg:col-span-7">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Verified AIUB students only
                </span>

                <h1 className="mt-5 font-serif text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl">
                  Buy and sell campus essentials inside AIUB.
                </h1>

                <p className="mt-4 max-w-xl text-base text-muted-foreground sm:text-lg">
                  Textbooks, calculators, lab gear, and electronics — traded
                  directly between verified students with safe on-campus
                  handoffs.
                </p>

                {/* Search bar */}
                <form
                  action="/listings"
                  method="GET"
                  className="mt-8 flex max-w-xl flex-col gap-2 sm:flex-row"
                >
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="search"
                      name="search"
                      placeholder="Search textbooks, calculators, laptops..."
                      aria-label="Search listings"
                      className="h-11 w-full rounded-md border border-input bg-background pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 cursor-pointer"
                  >
                    Search
                  </button>
                </form>

                {/* Primary CTAs */}
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    href="/listings"
                    className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
                  >
                    Browse listings
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  {(!user || !isAdminRole(user.role)) && (
                    <Link
                      href={user ? "/listings/new" : "/register"}
                      className="inline-flex items-center gap-2 rounded-md border border-transparent px-4 py-2 text-sm font-medium text-primary hover:underline"
                    >
                      {user ? "Post a listing" : "Create UniSwap account"}
                    </Link>
                  )}
                </div>
              </div>

              {/* Right column: editorial campus essentials photo */}
              <div className="lg:col-span-5">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-border bg-background shadow-sm">
                  <Image
                    src="/hero-campus.jpg"
                    alt="Textbooks, scientific calculator, headphones, notebook, and laptop arranged on a warm wooden desk"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 480px"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Trust strip */}
            <div className="mt-12 grid grid-cols-1 gap-4 border-t border-border pt-8 sm:grid-cols-3">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    AIUB Email Verified
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Every buyer and seller registers with a student.aiub.edu
                    address.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Handshake className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    On-Campus Handoff
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Make an offer, meet between classes, and complete the swap.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Tag className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Zero Platform Fees
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Keep 100% of what you sell — no commissions or middlemen.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Categories */}
        {categories.length > 0 && (
          <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-serif text-2xl font-bold text-foreground">
                Browse listings by category
              </h2>
              <Link
                href="/listings"
                className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                All categories
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/listings?categoryId=${category.id}`}
                  className="rounded-md border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Recent Listings */}
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl font-bold text-foreground">
                Recent listings
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Fresh posts from students around campus.
              </p>
            </div>

            <Link
              href="/listings"
              className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {listings.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {listings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          ) : (
            <div className="mt-6 flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card px-6 py-14 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-accent-foreground">
                <PackageOpen className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-serif text-lg font-bold text-foreground">
                No listings yet
              </h3>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Be the first AIUB student to list a textbook, calculator, or lab
                item.
              </p>
              {(!user || !isAdminRole(user.role)) && (
                <Link
                  href={user ? "/listings/new" : "/register"}
                  className="mt-5 inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
                >
                  {user ? "Post the first listing" : "Join UniSwap"}
                </Link>
              )}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}