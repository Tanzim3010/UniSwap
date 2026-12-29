"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { useToast } from "@/components/toast-provider";
import { PageHeader } from "@/components/page-header";
import { ConditionBadge } from "@/components/marketplace/condition-badge";
import { ListingImage } from "@/components/marketplace/listing-image";
import { marketplaceApi, MarketplaceError } from "@/lib/marketplace-api";
import { conditionLabel, type Category, type ListingCondition, type ListingStatus } from "@/types/api";
import { CONDITIONS, STATUSES, listingPrice, type ListingInput, type MarketplaceListing } from "@/types/marketplace";

const inputClass = "mt-1.5 w-full rounded-md border border-input bg-card px-3 py-2.5 text-sm placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring";

export function ListingForm({ categories, listing }: { categories: Category[]; listing?: MarketplaceListing }) {
  const router = useRouter();
  const { showToast } = useToast();
  const editing = Boolean(listing);

  const [title, setTitle] = useState(listing?.title ?? "");
  const [description, setDescription] = useState(listing?.description ?? "");
  const [price, setPrice] = useState(listing?.price != null ? String(listing.price) : "");
  const [categoryId, setCategoryId] = useState(listing?.category.id ?? "");
  const [condition, setCondition] = useState<ListingCondition | "">(listing?.condition ?? "");
  const [location, setLocation] = useState(listing?.location ?? "");
  const [status, setStatus] = useState<ListingStatus>(listing?.status ?? "ACTIVE");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setError("");

    if (!title.trim() || !description.trim() || !condition || !categoryId) {
      setError("Please complete all required fields.");
      return;
    }
    if (!categories.some((category) => category.id === categoryId)) {
      setError("Please select an active category.");
      return;
    }
    const amount = Number(price);
    if (!/^\d{1,10}(\.\d{1,2})?$/.test(price) || amount < 0.01 || amount > 9999999999.99) {
      setError("Enter a price from ৳0.01 to ৳9,999,999,999.99.");
      return;
    }

    const data: ListingInput = {
      title: title.trim(),
      description: description.trim(),
      price: amount,
      categoryId,
      condition,
      location: location.trim() || null,
    };

    if (listing) data.status = status;

    setSaving(true);
    try {
      const saved = await marketplaceApi<MarketplaceListing>(listing ? `/listings/${listing.id}` : "/listings", {
        method: listing ? "PATCH" : "POST",
        body: JSON.stringify(data),
      });
      showToast(editing ? "Listing updated successfully." : "Listing published successfully.");
      router.push(saved.status === "ACTIVE" ? `/listings/${saved.id}` : "/my/listings");
      router.refresh();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to save the listing.";
      setError(message);
      showToast(message, "error");
      if (err instanceof MarketplaceError && err.status === 401) {
        router.push(`/login?next=${encodeURIComponent(listing ? `/listings/${listing.id}/edit` : "/listings/new")}`);
      }
    } finally {
      setSaving(false);
    }
  }

  async function deleteListing() {
    if (!listing || saving || !window.confirm("Remove this listing from the marketplace?")) return;
    setSaving(true);
    setError("");
    try {
      await marketplaceApi(`/listings/${listing.id}`, { method: "DELETE" });
      showToast("Listing deleted successfully.");
      router.push("/listings");
      router.refresh();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to delete the listing.";
      setError(message);
      showToast(message, "error");
    } finally {
      setSaving(false);
    }
  }

  const selectedCategory = categories.find((category) => category.id === categoryId) ?? listing?.category;
  const cancelHref = listing ? (listing.status === "ACTIVE" ? `/listings/${listing.id}` : "/my/listings") : "/listings";

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-7 md:px-6 md:py-9">
      {editing && <Link href="/my/listings" className="mb-3 block text-xs text-muted-foreground hover:text-primary">← My listings</Link>}
      <PageHeader
        title={editing ? "Edit listing" : "Create a listing"}
        description={editing ? undefined : "Sell your unused textbooks, calculators and campus essentials."}
        action={editing && (
          <button type="button" disabled={saving} onClick={deleteListing} className="flex items-center gap-2 text-sm font-medium text-destructive hover:underline disabled:opacity-50">
            <Trash2 className="size-4" /> Delete listing
          </button>
        )}
      />

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <form onSubmit={handleSubmit} className="space-y-5 rounded-lg border bg-card p-5 md:p-6">
          <label className="block text-sm font-medium">
            Title <span className="text-accent-foreground">*</span>
            <input value={title} onChange={(event) => setTitle(event.target.value)} required maxLength={160}
              placeholder="e.g. Casio fx-991ES Plus calculator" className={inputClass} />
          </label>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="text-sm font-medium">
              Category <span className="text-accent-foreground">*</span>
              <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)} required className={inputClass}>
                <option value="">Select category</option>
                {listing && !categories.some((category) => category.id === listing.category.id) &&
                  <option value={listing.category.id} disabled>{listing.category.name} (inactive)</option>}
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
            </label>

            <label className="text-sm font-medium">
              Condition <span className="text-accent-foreground">*</span>
              <select value={condition} onChange={(event) => setCondition(event.target.value as ListingCondition | "")} required className={inputClass}>
                <option value="">Select condition</option>
                {CONDITIONS.map((value) => <option key={value} value={value}>{conditionLabel(value)}</option>)}
              </select>
            </label>

            <label className="text-sm font-medium">
              Price (৳) <span className="text-accent-foreground">*</span>
              <input type="number" min="0.01" max="9999999999.99" step="0.01" value={price} onChange={(event) => setPrice(event.target.value)}
                required placeholder="0.00" className={inputClass} />
            </label>
          </div>

          <label className="block text-sm font-medium">
            Description <span className="text-accent-foreground">*</span>
            <textarea value={description} onChange={(event) => setDescription(event.target.value)} required maxLength={10000} rows={5}
              placeholder="Describe the item, its condition, and anything buyers should know..." className={`${inputClass} resize-y`} />
            <span className="block text-right text-xs font-normal text-muted-foreground">{description.length}/10,000</span>
          </label>

          <section>
            <h2 className="text-sm font-medium">Photos</h2>
            <div className="mt-2 rounded-md border border-dashed border-input bg-muted/40 p-5 text-center">
              <ImagePlus className="mx-auto size-7 text-muted-foreground" />
              <p className="mt-2 text-sm font-medium">Photo upload not available yet</p>
              <p className="mt-1 text-xs text-muted-foreground">You can publish a listing without photos.</p>
            </div>

            {listing && listing.imageUrls?.length > 0 && (
              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
                {listing.imageUrls.map((url, index) => (
                  <ListingImage key={`${url}-${index}`} src={url} alt={`Photo ${index + 1}`} className="aspect-square rounded-md border" />
                ))}
              </div>
            )}
          </section>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium">
              Meetup location <span className="font-normal text-muted-foreground">(optional)</span>
              <input value={location} onChange={(event) => setLocation(event.target.value)} maxLength={160}
                placeholder="e.g. AIUB campus, Building D" className={inputClass} />
            </label>
            {editing && (
              <label className="block text-sm font-medium">
                Listing status
                <select value={status} onChange={(event) => setStatus(event.target.value as ListingStatus)} className={inputClass}>
                  {STATUSES.map((value) => <option key={value} value={value}>{value[0] + value.slice(1).toLowerCase()}</option>)}
                </select>
              </label>
            )}
          </div>

          {error && <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
            <span className="text-xs text-muted-foreground">* Required fields</span>
            <div className="flex gap-2">
              <Link href={cancelHref} className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted">Cancel</Link>
              <button type="submit" disabled={saving || categories.length === 0} className="rounded-md bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50">
                {saving ? "Saving..." : editing ? "Save changes" : "Publish listing"}
              </button>
            </div>
          </div>
        </form>

        {editing ? (
          <aside>
            <h2 className="mb-3 text-sm font-semibold">Listing preview</h2>
            <div className="overflow-hidden rounded-lg border bg-card">
              <ListingImage src={listing?.imageUrls?.[0]} alt={title || "Listing preview"} className="aspect-[4/3]" />
              <div className="space-y-2 p-4">
                <div className="flex justify-between gap-2 text-xs">
                  {condition && <ConditionBadge condition={condition} className="rounded px-2 py-1 font-medium" />}
                  <span className="text-muted-foreground">{selectedCategory?.name}</span>
                </div>
                <h3 className="break-words text-sm font-semibold">{title || "Listing title"}</h3>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-serif text-xl font-bold">{listingPrice(price && Number.isFinite(Number(price)) ? Number(price) : null)}</span>
                  <span className="truncate text-xs text-muted-foreground">{location}</span>
                </div>
              </div>
            </div>
          </aside>
        ) : (
          <aside className="rounded-lg border bg-secondary/50 p-5">
            <h2 className="font-serif text-lg font-semibold">Listing tips</h2>
            <ul className="mt-3 list-disc space-y-3 pl-4 text-sm leading-relaxed text-muted-foreground">
              <li>Use a clear, specific title.</li>
              <li>Be honest about the condition of your item.</li>
              <li>Set a fair price and choose a public campus meetup spot.</li>
            </ul>
          </aside>
        )}
      </div>
    </main>
  );
}
