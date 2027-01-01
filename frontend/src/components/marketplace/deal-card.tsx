import Link from "next/link";
import { ListingImage } from "@/components/marketplace/listing-image";
import type { TransactionStatus } from "@/types/api";
import { listingPrice } from "@/types/marketplace";

export const primaryButton =
  "inline-flex cursor-pointer items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:cursor-wait disabled:opacity-60";
export const outlineButton =
  "inline-flex cursor-pointer items-center justify-center rounded-lg border border-input bg-card px-5 py-2.5 text-sm font-semibold hover:bg-muted disabled:cursor-wait disabled:opacity-60";

const labels = {
  reserved: "Pending pickup",
  completed: "Completed",
  cancelled: "Cancelled",
  pending: "Pending seller review",
  accepted: "Accepted",
  rejected: "Declined",
  withdrawn: "Withdrawn",
};

export function StatusBadge({ status }: { status: keyof typeof labels }) {
  let color = "bg-foreground/10 text-muted-foreground";
  if (status === "accepted" || status === "completed") {
    color = "bg-primary text-primary-foreground";
  } else if (status === "rejected" || status === "reserved" || status === "cancelled") {
    color = "bg-accent text-accent-foreground";
  }
  return <span className={`rounded px-2 py-1 text-xs font-bold ${color}`}>{labels[status]}</span>;
}

export function Price({ amount }: { amount: string | null }) {
  return (
    <strong className="font-bold text-primary">
      {amount === null ? "Price not specified" : listingPrice(Number(amount))}
    </strong>
  );
}

export function TransactionLink({ id, status, children }: {
  id: string;
  status: TransactionStatus;
  children: React.ReactNode;
}) {
  return (
    <Link href={`/my/transactions/${id}`} className={status === "reserved" ? primaryButton : outlineButton}>
      {children}
    </Link>
  );
}

interface CardProps {
  listing: { title: string; imageUrls: string[] } | null;
  meta: React.ReactNode;
  children: React.ReactNode;
  action: React.ReactNode;
  muted?: boolean;
  fallbackTitle?: React.ReactNode;
}

export function DealCard({ listing, meta, children, action, muted, fallbackTitle }: CardProps) {
  return (
    <article className={`grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-4 rounded-lg border border-input p-4 sm:grid-cols-[6rem_minmax(0,1fr)] lg:grid-cols-[6rem_minmax(0,1fr)_auto] ${muted ? "bg-muted/80" : "bg-card"}`}>
      <ListingImage
        src={listing?.imageUrls[0]}
        alt={listing?.title ?? "Unavailable item"}
        className="h-20 w-full rounded-lg border border-input"
      />
      <div className="min-w-0 space-y-1.5 [overflow-wrap:anywhere]">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-muted-foreground">
          {meta}
        </div>
        <h2 className="font-bold leading-snug">{listing?.title ?? fallbackTitle ?? "Listing unavailable"}</h2>
        <p className="text-sm text-muted-foreground">{children}</p>
      </div>
      {action && <div className="col-span-2 flex flex-wrap items-center gap-2 sm:justify-end lg:col-span-1">{action}</div>}
    </article>
  );
}
