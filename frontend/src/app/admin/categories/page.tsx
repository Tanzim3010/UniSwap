import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { backendRequest } from "@/lib/marketplace-server";
import type { Category } from "@/types/api";

export const instant = false;

export default async function AdminCategoriesPage() {
  let categories: Category[] = [];
  let error = "";
  try {
    categories = await backendRequest<Category[]>("/admin/categories", true);
  } catch (err) {
    error = err instanceof Error ? err.message : "Could not load categories.";
  }

  return (
    <section>
      <PageHeader
        title="Categories"
        description={`${categories.length} categor${categories.length === 1 ? "y" : "ies"}, including inactive categories`}
        action={
          <Link
            href="/admin/categories/new"
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            <Plus aria-hidden="true" className="size-4" />
            New category
          </Link>
        }
      />
      {error ? (
        <p role="alert" className="mt-5 rounded-md border border-destructive/30 p-4 text-sm text-destructive">
          {error}
        </p>
      ) : categories.length ? (
        <div className="mt-5 overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Slug</th>
                <th className="px-4 py-3 font-medium">Description</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {categories.map((category) => (
                <tr key={category.id}>
                  <td className="px-4 py-3 font-medium">{category.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{category.slug}</td>
                  <td className="max-w-sm px-4 py-3 text-muted-foreground">
                    <span className="line-clamp-2">
                      {category.description || "No description"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        category.isActive
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {category.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/admin/categories/${category.id}/edit`} className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline">
                      <Pencil className="size-3.5" />Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="mt-5 rounded-lg border bg-card p-8 text-center text-sm text-muted-foreground">
          No categories yet. Create one to organize listings.
        </p>
      )}
    </section>
  );
}
