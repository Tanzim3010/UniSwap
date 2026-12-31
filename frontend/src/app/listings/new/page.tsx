import Link from "next/link";
import { Suspense } from "react";
import { ListingForm } from "@/components/marketplace/listing-form";
import { PageHeader } from "@/components/page-header";
import { backendRequest, getMarketplaceUser } from "@/lib/marketplace-server";
import { isAdminRole, type Category } from "@/types/api";

export default function CreateListingPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-7xl px-4 py-9 md:px-6">
          <PageHeader title="Create a listing" />
          <p className="mt-6 text-sm text-muted-foreground">
            Loading listing form...
          </p>
        </main>
      }
    >
      <CreateListingContent />
    </Suspense>
  );
}

async function CreateListingContent() {
  const user = await getMarketplaceUser();
  if (user && isAdminRole(user.role)) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-9 md:px-6">
        <PageHeader title="Listing creation unavailable" />
        <div className="mt-6 rounded-lg border bg-card p-6 text-sm">
          <p>Administrator accounts cannot create listings.</p>
          <Link href="/admin/listings" className="mt-3 inline-block font-semibold text-primary underline">
            View all listings
          </Link>
        </div>
      </main>
    );
  }
  let categories: Category[] = [];
  let error = "";

  if (user) {
    try {
      categories = await backendRequest<Category[]>("/categories");
      if (!categories.length) error = "No active categories are available. Contact an administrator.";
    } catch (err) {
      error = err instanceof Error ? err.message : "Unable to load categories.";
    }
  }

  if (!user || error) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-9 md:px-6">
        <PageHeader title="Create a listing" />
        <div className="mt-6 rounded-lg border bg-card p-6 text-sm">
          <p>{error || "Log in to post a listing."}</p>
          <Link href={error ? "/listings/new" : "/login?next=%2Flistings%2Fnew"} className="mt-3 inline-block font-semibold text-primary underline">{error ? "Try again" : "Log in"}</Link>
        </div>
      </main>
    );
  }

  return <ListingForm categories={categories} />;
}
