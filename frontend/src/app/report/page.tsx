import { Suspense } from "react";
import { redirect } from "next/navigation";

type SearchParams = Record<string, string | string[] | undefined>;

async function ReportRedirect({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const query = new URLSearchParams();
  for (const key of ["listingId", "reportedUserId"]) {
    const value = params[key];
    if (typeof value === "string") query.set(key, value);
  }
  return redirect(`/reports/new${query.size ? `?${query}` : ""}`);
}

export default function ReportPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return <Suspense fallback="Loading..."><ReportRedirect searchParams={searchParams} /></Suspense>;
}
