import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { AccountTabs } from "./account-tabs";
import { DealActions } from "./deal-actions";
import { DealCard, outlineButton, Price, StatusBadge, TransactionLink } from "./deal-card";
import { loadOffers } from "@/lib/deals-server";
import { OfferLabel } from "./offer-label";
import { shortRef } from "@/types/deals";
import { listingDate, listingPrice } from "@/types/marketplace";
import { conditionLabel } from "@/types/api";
import type { Offer } from "@/types/deals";

function OfferButtons({ offer, received }: { offer: Offer; received: boolean }) {
  const { status, listing, transaction } = offer;
  const open = listing?.status === "ACTIVE" && listing.category.isActive;
  if (transaction) {
    return <TransactionLink {...transaction}>View transaction</TransactionLink>;
  }
  if (!received && status === "pending" && offer.canWithdraw) {
    return <DealActions id={offer.id} options={["withdraw"]} />;
  }
  if (received && status === "pending") {
    return (
      <>
        {!open && <span className="text-sm text-muted-foreground">Unavailable for acceptance</span>}
        <DealActions id={offer.id} options={open ? ["reject", "accept"] : ["reject"]} />
      </>
    );
  }
  if (open && listing) {
    return <Link href={`/listings/${listing.id}`} className={outlineButton}>View listing</Link>;
  }
  return null;
}

interface OffersProps {
  received?: boolean;
  listingId?: string;
}

export async function OffersList({ received = false, listingId }: OffersProps) {
  const result = await loadOffers(received, listingId).catch(() => null);
  const offers = result?.offers;
  return (
    <>
      <PageHeader
        title={received ? "Offers received" : "My offers"}
        description={received
          ? "Review incoming offers from AIUB students. Accepting an offer creates a campus pickup transaction."
          : "Offers you have sent to sellers. A transaction is created only once a seller accepts your offer."}
        action={<AccountTabs active={received ? "received" : "offers"} />}
      />
      <div className="mt-8 space-y-4">
        {listingId && (
          <Link href="/my/offers/received" className="inline-block text-sm font-semibold text-primary underline">
            Show all received offers
          </Link>
        )}
        {!offers && <p role="alert">Could not load offers. Check the listing or try again.</p>}
        {result?.partial && <p role="alert">Some records could not be loaded. Please refresh the page.</p>}
        {!result?.partial && offers?.length === 0 && (
          <p className="rounded-lg border bg-card p-5 text-sm text-muted-foreground">
            {received ? "No offers received yet." : "You haven’t sent any offers yet."}{" "}
            <Link className="font-semibold text-primary underline" href={received ? "/my/listings" : "/listings"}>
              {received ? "My listings" : "Browse listings"}
            </Link>
          </p>
        )}

        {offers?.map((offer) => {
          const { listing, status, transaction } = offer;
          return (
            <DealCard
              key={offer.id}
              listing={listing}
              fallbackTitle={<OfferLabel offerId={offer.id} field="title" fallback={"Listing " + shortRef(offer.listingId)} />}
              muted={status === "rejected" || status === "withdrawn"}
              meta={received ? (
                <>
                  {listing && <span className="rounded bg-accent px-2 py-1 text-accent-foreground">{conditionLabel(listing.condition)}</span>}
                  From {offer.buyer.displayName} · {listingDate(offer.createdAt)}
                  {status !== "pending" && <StatusBadge status={status} />}
                </>
              ) : (
                <>
                  <StatusBadge status={status} />
                  {listing && <span>{conditionLabel(listing.condition)} · {listing.location || "Campus pickup"}</span>}
                </>
              )}
              action={<OfferButtons offer={offer} received={received} />}
            >
              {transaction ? (
                <>
                  Agreed price: <Price amount={transaction.agreedPrice} /> ·{" "}
                  {transaction.status === "reserved" ? "Transaction created" : "Transaction " + transaction.status}
                </>
              ) : (
                <>
                  {received ? "Offered: " : "Your offer: "}
                  <Price amount={offer.offeredPrice} />
                  {received && offer.message && <> — “{offer.message}”</>}
                  {!received && offer.offeredPrice !== null && listing?.price != null && <> (Listed at {listingPrice(listing.price)})</>}
                </>
              )}
            </DealCard>
          );
        })}
      </div>
    </>
  );
}
