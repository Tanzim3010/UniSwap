import { notFound } from "next/navigation";
import { OffersList } from "@/components/marketplace/offers-list";
import { isResourceId } from "@/lib/marketplace-server";

export const instant = false;

type Props = { searchParams: Promise<{ listingId?: string | string[] }> };

export default async function OffersReceivedPage({ searchParams }: Props) {
  const { listingId } = await searchParams;
  if (listingId !== undefined && !isResourceId(listingId)) notFound();

  return <OffersList received listingId={listingId} />;
}
