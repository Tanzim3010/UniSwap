"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { PageHeader } from "@/components/page-header";
import { useToast } from "@/components/toast-provider";
import { apiClient, getApiErrorMessage } from "@/lib/api-client";
import type { Category } from "@/types/api";

const inputClass =
  "mt-1.5 w-full min-w-0 max-w-full rounded-md border border-input bg-card px-3 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-ring";

export default function NewCategoryPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function createCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setError("");
    setSaving(true);
    try {
      await apiClient.post<Category>("/marketplace/categories", {
        name: name.trim(),
        ...(slug.trim() ? { slug: slug.trim().toLowerCase() } : {}),
        ...(description.trim() ? { description: description.trim() } : {}),
      });
      showToast("Category created successfully.");
      router.push("/admin/categories");
      router.refresh();
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not create category."));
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
        <PageHeader
          title="Create category"
          description="Add a category for campus marketplace listings."
        />
      </div>
      <form
        onSubmit={createCategory}
        className="mt-6 space-y-5 rounded-lg border border-border bg-card p-5 sm:p-7"
      >
        <label className="block text-sm font-medium">
          Category name
          <input
            required
            minLength={1}
            maxLength={120}
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={inputClass}
          />
        </label>
        <label className="block text-sm font-medium">
          Slug <span className="font-normal text-muted-foreground">(optional)</span>
          <input
            maxLength={120}
            pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
            placeholder="Generated from category name if empty"
            value={slug}
            onChange={(event) => setSlug(event.target.value)}
            className={inputClass}
          />
        </label>
        <label className="block text-sm font-medium">
          Description <span className="font-normal text-muted-foreground">(optional)</span>
          <textarea
            maxLength={2000}
            rows={4}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className={`${inputClass} w-full min-w-0 max-w-full resize-none`}
          />
        </label>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2 border-t border-border pt-5">
          <Link href="/admin/categories" className="rounded-md border px-4 py-2 text-sm font-medium">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
          >
            {saving ? "Creating..." : "Create category"}
          </button>
        </div>
      </form>
    </section>
  );
}
