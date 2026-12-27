import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { backendRequest } from "@/lib/marketplace-server";
import type { Category } from "@/types/api";

export default async function CategoriesPage() {
  let categories: Category[] = [];
  let error = "";

  try {
    categories = await backendRequest<Category[]>("/categories");
  } catch (err) {
    error = err instanceof Error ? err.message : "Unable to load categories.";
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-7 md:px-6 md:py-9">
      <PageHeader title="Browse by category" description="Find exactly what you need for your campus life." />

      {error ? (
        <div role="alert" className="mt-6 rounded-lg border border-destructive/30 bg-card p-6 text-sm text-destructive">{error} <Link href="/categories" className="underline">Try again</Link></div>
      ) : categories.length ? (
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
          {categories.map((category) => (
            <Link key={category.id} href={`/listings?categoryId=${encodeURIComponent(category.id)}`}
              className="group overflow-hidden rounded-lg border bg-card transition-colors hover:border-primary">
              <div className="aspect-[4/3] bg-muted" />
              <div className="p-4">
                <h2 className="font-serif text-lg font-semibold group-hover:text-primary">{category.name}</h2>
                {category.description && <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{category.description}</p>}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-lg border bg-card p-8 text-center text-sm text-muted-foreground">No categories available yet.</div>
      )}
    </main>
  );
}
