"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { PageHeader } from "@/components/page-header";
import { useToast } from "@/components/toast-provider";
import { MarketplaceError, marketplaceApi } from "@/lib/marketplace-api";
import type { Category } from "@/types/api";

const inputClass =
  "mt-1.5 w-full min-w-0 max-w-full rounded-md border border-input bg-card px-3 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-ring";

export default function EditCategoryPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadCategory() {
      try {
        const categories = await marketplaceApi<Category[]>("/admin/categories", {
          signal: controller.signal,
        });
        const category = categories.find((item) => item.id === id);
        if (!category) throw new MarketplaceError("Category not found.", 404);
        if (!active) return;
        setName(category.name);
        setSlug(category.slug);
        setDescription(category.description ?? "");
        setIsActive(category.isActive);
      } catch (err) {
        if (active && !controller.signal.aborted) {
          setError(err instanceof Error ? err.message : "Could not load category.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadCategory();
    return () => {
      active = false;
      controller.abort();
    };
  }, [id]);

  async function updateCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setError("");
    setSaving(true);
    try {
      await marketplaceApi<Category>(`/categories/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: name.trim(),
          slug: slug.trim().toLowerCase(),
          description: description.trim() ? description.trim() : null,
          isActive,
        }),
      });
      showToast("Category updated successfully.");
      router.push("/admin/categories");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update category.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="max-w-2xl">
      <Link href="/admin/categories" className="text-sm font-medium text-primary hover:underline">
        Back to categories
      </Link>
      <div className="mt-3">
        <PageHeader title="Edit category" description="Update category information for campus marketplace listings." />
      </div>
      {loading ? (
        <div className="mt-6 h-64 animate-pulse rounded-lg border bg-muted" aria-live="polite">Loading category...</div>
      ) : (
        <form onSubmit={updateCategory} className="mt-6 space-y-5 rounded-lg border border-border bg-card p-5 sm:p-7">
          <label className="block text-sm font-medium">
            Category name
            <input required minLength={1} maxLength={120} value={name} onChange={(event) => setName(event.target.value)} className={inputClass} />
          </label>
          <label className="block text-sm font-medium">
            Slug
            <input required maxLength={120} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={slug} onChange={(event) => setSlug(event.target.value)} className={inputClass} />
          </label>
          <label className="block text-sm font-medium">
            Description <span className="font-normal text-muted-foreground">(optional)</span>
            <textarea maxLength={2000} rows={4} value={description} onChange={(event) => setDescription(event.target.value)} className={`${inputClass} w-full min-w-0 max-w-full resize-none`} />
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={isActive} onChange={(event) => setIsActive(event.target.checked)} className="size-4 accent-primary" />
            Active category
          </label>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <div className="flex justify-end gap-2 border-t border-border pt-5">
            <Link href="/admin/categories" className="rounded-md border px-4 py-2 text-sm font-medium">Cancel</Link>
            <button type="submit" disabled={saving} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
