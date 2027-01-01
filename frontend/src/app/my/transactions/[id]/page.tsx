import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ListingImage } from "@/components/marketplace/listing-image";
import { DealActions } from "@/components/marketplace/deal-actions";
import { Price, StatusBadge } from "@/components/marketplace/deal-card";
import { loadTransactions } from "@/lib/deals-server";
import { OfferLabel } from "@/components/marketplace/offer-label";
import { getMarketplaceUser, isResourceId } from "@/lib/marketplace-server";
import { conditionLabel } from "@/types/api";
import { listingDate } from "@/types/marketplace";
import { transactionCode, shortRef, type Transaction } from "@/types/deals";
import { ReportIssue } from "./report-issue";

export const instant = false;

function ExchangeProgress({ deal }: { deal: Transaction }) {
  if (deal.status === "cancelled") {
    return (
      <p className="mt-4 text-sm text-muted-foreground">
        This transaction was cancelled{deal.cancelledAt && " on " + listingDate(deal.cancelledAt)}.
      </p>
    );
  }

  const completed = deal.status === "completed";
  const steps = [
    { title: "Offer accepted", note: listingDate(deal.createdAt), state: "Done" },
    { title: "Campus pickup", note: completed ? "Item handed over" : "Inspect item on campus", state: completed ? "Done" : "Current" },
    { title: "Confirm handoff", note: deal.completedAt ? listingDate(deal.completedAt) : "Seller confirms completion", state: completed ? "Done" : "Next" },
  ];
  const colors: Record<string, string> = {
    Done: "border-primary bg-muted text-primary",
    Current: "border-accent-foreground bg-muted text-accent-foreground",
    Next: "border-input text-muted-foreground",
  };

  return (
    <ol className="mt-4 grid gap-4 sm:grid-cols-3">
      {steps.map((step, index) => (
        <li key={step.title} className={`rounded-lg border p-4 ${colors[step.state]}`}>
          <p className="text-xs font-bold">Step {index + 1} · {step.state}</p>
          <h3 className="my-1.5 font-bold text-foreground">{step.title}</h3>
          <p className="text-sm text-muted-foreground">{step.note}</p>
        </li>
      ))}
    </ol>
  );
}

export default async function TransactionDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isResourceId(id)) notFound();
  const user = await getMarketplaceUser();
  if (!user) redirect("/login");

  const [deal] = await loadTransactions(id).catch(() => []);
  const backLink = (
    <Link href="/my/transactions" className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline">
      <ArrowLeft className="size-4" /> Back to My Transactions
    </Link>
  );
  if (!deal) {
    return <>{backLink}<p role="alert" className="mt-6">Transaction unavailable. Check your account or try again.</p></>;
  }

  const { listing, buyer, seller, status } = deal;
  const isSeller = user.id === seller.id;
  const other = isSeller ? buyer : seller;
  const showEmails = status !== "cancelled";
  const location = listing?.location || <OfferLabel offerId={deal.offerId} field="location" fallback="Campus pickup" />;
  const sellerLabel = listing || isSeller || seller.displayName !== "Seller " + shortRef(seller.id) ? seller.displayName : (
    <OfferLabel offerId={deal.offerId} field="seller" fallback={seller.displayName} />
  );

  return (
    <>
      {backLink}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-b pb-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-serif text-2xl font-bold tracking-tight sm:text-3xl">
            Transaction {transactionCode(id)}
          </h1>
          <StatusBadge status={status} />
        </div>
        <ReportIssue transactionId={id} participantId={other.id} name={other.displayName} />
      </div>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-3 lg:gap-8">
        <div className="space-y-6 lg:col-span-2">
          <section className="flex flex-col gap-5 rounded-lg border border-input bg-card p-5 sm:flex-row sm:items-center sm:p-6">
            <ListingImage src={listing?.imageUrls[0]} alt={listing?.title ?? "Item"}
              className="h-28 w-36 shrink-0 rounded-lg border border-input" />
            <div className="min-w-0 space-y-1.5 [overflow-wrap:anywhere]">
              {listing ? (
                <p className="flex flex-wrap items-center gap-2 text-xs font-bold text-muted-foreground">
                  <span className="rounded bg-accent px-2 py-1 text-accent-foreground">{conditionLabel(listing.condition)}</span>
                  {listing.category.name}
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  <OfferLabel offerId={deal.offerId} field="category" fallback="Listing no longer public" />
                </p>
              )}
              <h2 className="text-lg font-bold">{listing?.title ?? <OfferLabel offerId={deal.offerId} field="title" fallback={"Listing " + shortRef(deal.listingId)} />}</h2>
              <p className="text-2xl"><Price amount={deal.agreedPrice} /></p>
              <p className="text-sm text-muted-foreground">Created when offer was accepted · {location}</p>
            </div>
          </section>
          <section className="rounded-lg border border-input bg-card p-5 sm:p-6">
            <h2 className="font-bold">Exchange progress</h2>
            <ExchangeProgress deal={deal} />
          </section>
        </div>

        <aside className="space-y-5 rounded-lg border border-input bg-muted p-5 sm:p-6">
          <h2 className="font-bold">Participants</h2>
          <dl className="space-y-3 text-sm [overflow-wrap:anywhere]">
            <div>
              <dt className="mb-0.5 text-xs font-semibold text-muted-foreground">Seller</dt>
              <dd className="font-semibold text-foreground">{sellerLabel}</dd>
              {showEmails && seller.email && (
                <dd className="mt-0.5 text-xs">
                  <a href={`mailto:${seller.email}`} className="text-primary hover:underline">
                    {seller.email}
                  </a>
                </dd>
              )}
            </div>
            <div>
              <dt className="mb-0.5 text-xs font-semibold text-muted-foreground">Buyer</dt>
              <dd className="font-semibold text-foreground">{buyer.displayName}</dd>
              {showEmails && buyer.email && (
                <dd className="mt-0.5 text-xs">
                  <a href={`mailto:${buyer.email}`} className="text-primary hover:underline">
                    {buyer.email}
                  </a>
                </dd>
              )}
            </div>
            <div>
              <dt className="mb-0.5 text-xs font-semibold text-muted-foreground">Pickup location</dt>
              <dd className="font-semibold">{location}</dd>
            </div>
          </dl>
          {status === "reserved" && (
            <div className="grid gap-1">
              {!isSeller && <p className="text-sm text-muted-foreground">The seller confirms the handoff after pickup.</p>}
              <DealActions id={id} options={isSeller ? ["complete", "cancel"] : ["cancel"]} />
            </div>
          )}
        </aside>
      </div>
    </>
  );
}