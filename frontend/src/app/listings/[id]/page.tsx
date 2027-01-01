"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, type SubmitEvent } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Flag, HandCoins, ShieldCheck, Pencil } from "lucide-react";
import { ConditionBadge } from "@/components/marketplace/condition-badge";
import { ListingImage } from "@/components/marketplace/listing-image";
import { ListingCard } from "@/components/marketplace/listing-card";
import { useToast } from "@/components/toast-provider";
import { rememberOffer } from "@/components/marketplace/offer-label";
import { marketplaceApi, MarketplaceError } from "@/lib/marketplace-api";
import { conditionLabel, type User } from "@/types/api";
import { listingDate, listingPrice, type ListingResults, type MarketplaceListing } from "@/types/marketplace";

const inputClass = "mt-1.5 w-full min-w-0 max-w-full rounded-md border border-input bg-card px-3 py-2 text-sm";

export default function ListingDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { showToast } = useToast();
  const [listing, setListing] = useState<MarketplaceListing | null>(null);
  const [related, setRelated] = useState<MarketplaceListing[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedImage, setSelectedImage] = useState(0);
  const [panel, setPanel] = useState<"offer" | "report" | null>(null);
  const [offerPrice, setOfferPrice] = useState("");
  const [message, setMessage] = useState("");
  const [reason, setReason] = useState("");
  const [reportDescription, setReportDescription] = useState("");
  const [actionError, setActionError] = useState("");
  const [saving, setSaving] = useState(false);
  const [offerSent, setOfferSent] = useState(false);
  const [reported, setReported] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;

    async function loadListing() {
      try {
        const [item, currentUser] = await Promise.all([
          marketplaceApi<MarketplaceListing>(`/listings/${encodeURIComponent(id)}`, { signal }),
          marketplaceApi<User>("/users/me", { signal }).catch(() => null),
        ]);
        if (signal.aborted) return;
        setListing(item);
        setUser(currentUser);
        setSelectedImage(0);
        setPanel(null);
        setOfferSent(false);
        setReported(false);
        setOfferPrice("");
        setMessage("");
        setReason("");
        setReportDescription("");
        setActionError("");
        setError("");
        setRelated([]);
        setLoading(false);

        if (item.category?.id) {
          const results = await marketplaceApi<ListingResults>(`/listings?categoryId=${encodeURIComponent(item.category.id)}&limit=5`, { signal }).catch(() => null);
          if (!signal.aborted && results) setRelated(results.items.filter((other) => other.id !== item.id).slice(0, 4));
        }
      } catch (err) {
        if (!signal.aborted) {
          setListing(null);
          setError(err instanceof Error ? err.message : "Unable to load listing.");
          setLoading(false);
        }
      }
    }

    void loadListing();
    return () => controller.abort();
  }, [id]);

  function openPanel(value: "offer" | "report") {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(`/listings/${id}`)}`);
      return;
    }
    setActionError("");
    setPanel((previous) => previous === value ? null : value);
  }

  async function submitOffer(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!listing || saving) return;
    setActionError("");

    if (offerPrice && (!/^\d{1,8}(\.\d{1,2})?$/.test(offerPrice) || Number(offerPrice) < 0.01)) {
      setActionError("Enter a valid offer with up to 8 digits and 2 decimal places.");
      return;
    }

    setSaving(true);
    try {
      const offer = await marketplaceApi<{ id: string }>("/offers", {
        method: "POST",
        body: JSON.stringify({
          listingId: listing.id,
          ...(offerPrice ? { offeredPrice: Number(offerPrice) } : {}),
          ...(message.trim() ? { message: message.trim() } : {}),
        }),
      });
      setPanel(null);
      rememberOffer(offer.id, listing);
      setOfferSent(true);
      showToast("Offer sent successfully.");
    } catch (err) {
      const text = err instanceof Error ? err.message : "Unable to send offer.";
      setActionError(text);
      if (err instanceof MarketplaceError && err.status === 401) router.push(`/login?next=${encodeURIComponent(`/listings/${id}`)}`);
    } finally {
      setSaving(false);
    }
  }

  async function submitReport(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!listing || saving || !reason.trim()) return;
    setSaving(true);
    setActionError("");
    try {
      await marketplaceApi(`/listings/${listing.id}/reports`, {
        method: "POST",
        body: JSON.stringify({
          reason: reason.trim(),
          ...(reportDescription.trim() ? { description: reportDescription.trim() } : {}),
        }),
      });
      setPanel(null);
      setReported(true);
      showToast("Report submitted successfully.");
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Unable to submit the report.");
      if (err instanceof MarketplaceError && err.status === 401) router.push(`/login?next=${encodeURIComponent(`/listings/${id}`)}`);
    } finally {
      setSaving(false);
    }
  }

  const isOwner = !!user && user.id === listing?.seller.id;
  const photos = listing?.imageUrls ?? [];

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-7 md:px-6 md:py-9">
      <Link href="/listings" className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary">
        <ArrowLeft className="size-4" /> Back to listings
      </Link>

      {loading || (listing && listing.id !== id) ? (
        <div className="grid animate-pulse gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]" aria-live="polite">
          <div className="aspect-[4/3] rounded-lg bg-muted" />
          <div className="space-y-4"><div className="h-7 w-3/4 rounded bg-muted" /><div className="h-10 w-1/3 rounded bg-muted" /><div className="h-40 rounded bg-muted" /></div>
          <span className="sr-only">Loading listing...</span>
        </div>
      ) : error || !listing ? (
        <div role="alert" className="rounded-lg border bg-card p-8">
          <h1 className="font-serif text-2xl font-bold">Listing unavailable</h1>
          <p className="mt-2 text-sm text-muted-foreground">{error || "This listing may no longer be available."}</p>
        </div>
      ) : (
        <>
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-8">
            <section aria-label="Listing photos">
              <div className="relative">
                <ListingImage src={photos[selectedImage]} alt={listing.title} className="aspect-[4/3] rounded-lg border" contain />
                {photos.length > 1 && (
                  <>
                    <button type="button" aria-label="Previous photo" onClick={() => setSelectedImage((index) => (index + photos.length - 1) % photos.length)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border bg-card/95 p-2"><ChevronLeft className="size-5" /></button>
                    <button type="button" aria-label="Next photo" onClick={() => setSelectedImage((index) => (index + 1) % photos.length)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border bg-card/95 p-2"><ChevronRight className="size-5" /></button>
                  </>
                )}
              </div>
              {photos.length > 1 && (
                <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                  {photos.map((photo, index) => (
                    <button key={`${photo}-${index}`} type="button" aria-label={`View photo ${index + 1}`} aria-pressed={selectedImage === index}
                      onClick={() => setSelectedImage(index)}
                      className={`w-20 shrink-0 overflow-hidden rounded-md border-2 ${selectedImage === index ? "border-primary" : "border-border"}`}>
                      <ListingImage src={photo} alt={`Photo ${index + 1}`} className="aspect-square" />
                    </button>
                  ))}
                </div>
              )}
            </section>

            <section className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <ConditionBadge condition={listing.condition} className="rounded px-2 py-1 font-semibold" />
                <Link href={`/listings?categoryId=${encodeURIComponent(listing.category.id)}`} className="text-muted-foreground hover:text-primary">{listing.category.name}</Link>
              </div>
              <h1 className="mt-2 break-words font-serif text-3xl font-bold tracking-tight">{listing.title}</h1>
              <p className="mt-1 font-serif text-3xl font-bold text-primary">{listingPrice(listing.price)}</p>

              <div className="mt-6">
                <h2 className="text-sm font-semibold">Description</h2>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground">{listing.description || "No description provided."}</p>
              </div>

              <dl className="mt-5 grid grid-cols-2 gap-x-5 gap-y-4 border-y py-5 text-sm">
                <div><dt className="text-xs text-muted-foreground">Condition</dt><dd className="mt-1 font-medium">{conditionLabel(listing.condition)}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Listed on</dt><dd className="mt-1 font-medium">{listingDate(listing.createdAt)}</dd></div>
                <div>
                  <dt className="text-xs text-muted-foreground">Seller</dt>
                  <dd className="mt-1 min-w-0">
                    <Link href={`/profile/${encodeURIComponent(listing.seller.id)}`} className="block break-words font-medium hover:text-primary hover:underline">
                      {listing.seller.displayName}
                    </Link>
                  </dd>
                </div>
                <div><dt className="text-xs text-muted-foreground">Meetup location</dt><dd className="mt-1 break-words font-medium">{listing.location || "Not specified"}</dd></div>
              </dl>

              {isOwner ? (
                <Link href={`/listings/${listing.id}/edit`} className="mt-5 flex w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground"><Pencil className="size-4" /> Edit listing</Link>
              ) : (
                <div className="mt-5 flex gap-2">
                  <button type="button" onClick={() => openPanel("offer")} disabled={offerSent || saving}
                    className="flex flex-1 items-center justify-center gap-2 rounded-md bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60">
                    <HandCoins className="size-4" /> {offerSent ? "Offer sent" : "Make an offer"}
                  </button>
                  <button type="button" aria-label="Report listing" title={reported ? "Report submitted" : "Report listing"}
                    disabled={reported || saving} onClick={() => openPanel("report")} className="rounded-md border bg-card px-3 hover:bg-muted disabled:opacity-50"><Flag className="size-4" /></button>
                </div>
              )}

              {panel === "offer" && (
                <form onSubmit={submitOffer} className="mt-3 space-y-3 rounded-lg border bg-card p-4">
                  <h2 className="font-serif text-lg font-semibold">Make an offer</h2>
                  <label className="block text-sm font-medium">Offered price (৳, optional)
                    <input type="number" min="0.01" max="99999999.99" step="0.01" value={offerPrice} onChange={(event) => setOfferPrice(event.target.value)} className={`${inputClass} [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`} placeholder="Enter an amount" />
                  </label>
                  <label className="block text-sm font-medium">Message (optional)
                    <textarea rows={3} value={message} onChange={(event) => setMessage(event.target.value)} className={`${inputClass} w-full min-w-0 max-w-full resize-none`} placeholder="Send a message to the seller" />
                  </label>
                  {actionError && <p role="alert" className="text-sm text-destructive">{actionError}</p>}
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => setPanel(null)} className="rounded-md border px-3 py-2 text-sm">Cancel</button>
                    <button type="submit" disabled={saving} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">{saving ? "Sending..." : "Send offer"}</button>
                  </div>
                </form>
              )}

              {panel === "report" && (
                <form onSubmit={submitReport} className="mt-3 space-y-3 rounded-lg border bg-card p-4">
                  <h2 className="font-serif text-lg font-semibold">Report listing</h2>
                  <label className="block text-sm font-medium">Reason
                    <select required value={reason} onChange={(event) => setReason(event.target.value)} className={inputClass}>
                      <option value="">Select reason</option>
                      <option value="Misleading listing">Misleading listing</option>
                      <option value="Inappropriate content">Inappropriate content</option>
                      <option value="Suspicious listing">Suspicious listing</option>
                      <option value="Other">Other</option>
                    </select>
                  </label>
                  <label className="block text-sm font-medium">Additional details (optional)
                    <textarea rows={3} value={reportDescription} onChange={(event) => setReportDescription(event.target.value)} className={`${inputClass} w-full min-w-0 max-w-full resize-none`} />
                  </label>
                  {actionError && <p role="alert" className="text-sm text-destructive">{actionError}</p>}
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => setPanel(null)} className="rounded-md border px-3 py-2 text-sm">Cancel</button>
                    <button type="submit" disabled={saving} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">{saving ? "Submitting..." : "Submit report"}</button>
                  </div>
                </form>
              )}

              <div className="mt-4 flex gap-2.5 rounded-lg border bg-secondary/40 p-3.5">
                <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" />
                <div><h2 className="text-sm font-semibold">Trade safely</h2><p className="mt-1 text-xs leading-relaxed text-muted-foreground">Meet in a public place on campus and check the item before paying.</p></div>
              </div>
            </section>
          </div>

          {related.length > 0 && (
            <section className="mt-8 border-t pt-6">
              <h2 className="mb-4 font-serif text-2xl font-bold">Similar listings</h2>
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {related.map((item) => <ListingCard key={item.id} listing={item} />)}
              </div>
            </section>
          )}
        </>
      )}
    </main>
  );
}
