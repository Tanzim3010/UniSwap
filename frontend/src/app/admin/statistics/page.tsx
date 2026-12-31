import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowLeftRight,
  ArrowRight,
  Clock3,
  Flag,
  Handshake,
  Package,
  Users,
} from "lucide-react";
import { AdminDataNotice } from "@/components/admin/admin-ui";
import { PageHeader } from "@/components/page-header";
import { backendRequest } from "@/lib/marketplace-server";

interface Statistics {
  totalUsers: number;
  totalListings: number;
  totalOffers: number;
  totalTransactions: number;
  totalReports: number;
  pendingReports: number;
}

const metrics: {
  key: keyof Statistics;
  label: string;
  icon: typeof Users;
}[] = [
  { key: "totalUsers", label: "Total users", icon: Users },
  { key: "totalListings", label: "Total listings", icon: Package },
  { key: "totalOffers", label: "Total offers", icon: Handshake },
  { key: "totalTransactions", label: "Total transactions", icon: ArrowLeftRight },
  { key: "totalReports", label: "Total reports", icon: Flag },
  { key: "pendingReports", label: "Pending reports", icon: Clock3 },
];

export default function StatisticsPage() {
  return (
    <Suspense
      fallback={
        <>
          <PageHeader
            title="Marketplace statistics"
            description="Overview of activity across the UniSwap marketplace."
          />
          <div className="mt-6">
            <AdminDataNotice loading loadingLabel="Loading statistics..." />
          </div>
        </>
      }
    >
      <StatisticsContent />
    </Suspense>
  );
}

async function StatisticsContent() {
  let data: Statistics | null = null;
  let error = "";

  try {
    data = await backendRequest<Statistics>("/admin/statistics", true);
  } catch (err) {
    error =
      err instanceof Error
        ? err.message
        : "Could not load marketplace statistics.";
  }

  const pendingPercentage =
    data && data.totalReports > 0
      ? Math.min(100, (data.pendingReports / data.totalReports) * 100)
      : 0;

  return (
    <>
      <PageHeader
        title="Marketplace statistics"
        description="Overview of activity across the UniSwap marketplace."
      />
      <div className="mt-6">
        {error || !data ? (
          <AdminDataNotice error={error || "No statistics are available."} />
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {metrics.map(({ key, label, icon: Icon }) => (
                <article
                  key={key}
                  className="rounded-xl border border-border bg-card p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium text-muted-foreground">
                      {label}
                    </p>
                    <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                  </div>
                  <p className="mt-4 font-serif text-3xl font-bold tabular-nums text-card-foreground">
                    {data[key].toLocaleString("en-BD")}
                  </p>
                </article>
              ))}
            </div>

            <section className="mt-6 rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-lg font-semibold">
                    Reports overview
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {data.pendingReports} of {data.totalReports} reports are
                    awaiting review.
                  </p>
                </div>
                <Link
                  href="/admin/reports"
                  className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/10"
                >
                  Manage reports
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
              <div
                className="mt-5 h-3 overflow-hidden rounded-full bg-muted"
                role="progressbar"
                aria-label="Pending reports"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(pendingPercentage)}
              >
                <div
                  className="h-full rounded-full bg-primary transition-[width]"
                  style={{ width: `${pendingPercentage}%` }}
                />
              </div>
              <div className="mt-3 flex justify-between gap-2 text-xs text-muted-foreground">
                <span>Pending: {data.pendingReports}</span>
                <span>
                  Other statuses:{" "}
                  {Math.max(0, data.totalReports - data.pendingReports)}
                </span>
              </div>
            </section>
          </>
        )}
      </div>
    </>
  );
}
