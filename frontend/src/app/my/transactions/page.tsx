import { redirect } from "next/navigation";
import { AccountTabs } from "@/components/marketplace/account-tabs";
import {
  DealCard,
  Price,
  StatusBadge,
  TransactionLink,
} from "@/components/marketplace/deal-card";
import { PageHeader } from "@/components/page-header";
import { loadTransactions } from "@/lib/deals-server";
import { OfferLabel } from "@/components/marketplace/offer-label";
import { getMarketplaceUser } from "@/lib/marketplace-server";
import { transactionCode, shortRef } from "@/types/deals";

export const instant = false;

export default async function TransactionsPage() {
  const user = await getMarketplaceUser();
  if (!user) redirect("/login");
  const transactions = await loadTransactions().catch(() => null);

  return (
    <>
      <PageHeader
        title="My transactions"
        description="Transactions created when an offer is accepted, tracked through campus pickup."
        action={<AccountTabs active="transactions" />}
      />
      <div className="mt-8 space-y-4">
        {!transactions && (
          <p role="alert">Could not load transactions. Please try again.</p>
        )}
        {transactions?.length === 0 && (
          <p className="rounded-lg border bg-card p-5 text-sm text-muted-foreground">
            Your transactions will appear here when an offer is accepted.
          </p>
        )}
        {transactions?.map(
          ({
            id,
            listingId,
            offerId,
            listing,
            status,
            agreedPrice,
            buyer,
            seller,
          }) => (
            <DealCard
              key={id}
              listing={listing}
              fallbackTitle={
                <OfferLabel
                  offerId={offerId}
                  field="title"
                  fallback={"Listing " + shortRef(listingId)}
                />
              }
              muted={status !== "reserved"}
              meta={
                <>
                  <StatusBadge status={status} />
                  <span className="font-mono">{transactionCode(id)}</span>
                </>
              }
              action={
                <TransactionLink id={id} status={status}>
                  View details
                </TransactionLink>
              }
            >
              Agreed price: <Price amount={agreedPrice} /> ·{" "}
              {buyer.id === user.id ? (
                <>
                  Seller:{" "}
                  <span className="font-medium text-foreground">
                    {seller.displayName === "Seller " + shortRef(seller.id) ? (
                      <OfferLabel
                        offerId={offerId}
                        field="seller"
                        fallback={seller.displayName}
                      />
                    ) : (
                      seller.displayName
                    )}
                  </span>
                </>
              ) : (
                <>
                  Buyer:{" "}
                  <span className="font-medium text-foreground">
                    {buyer.displayName}
                  </span>
                </>
              )}
              {" · "}
              {listing?.location || (
                <OfferLabel
                  offerId={offerId}
                  field="location"
                  fallback="Campus pickup"
                />
              )}
            </DealCard>
          )
        )}
      </div>
    </>
  );
}