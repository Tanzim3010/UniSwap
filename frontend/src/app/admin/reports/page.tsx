"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, Trash2 } from "lucide-react";
import {
  AdminDataNotice,
  AdminStatusBadge,
} from "@/components/admin/admin-ui";
import { PageHeader } from "@/components/page-header";
import { useToast } from "@/components/toast-provider";
import { apiClient, getApiErrorMessage } from "@/lib/api-client";
import type { MarketplaceReport, ReportStatus } from "@/types/api";

const statusLabels: Record<ReportStatus, string> = {
  pending: "Pending",
  reviewed: "Reviewed",
  resolved: "Resolved",
  rejected: "Rejected",
};

const decisionLabels: Record<Exclude<ReportStatus, "pending">, string> = {
  reviewed: "Mark reviewed",
  resolved: "Resolve",
  rejected: "Reject",
};

type ReviewDecision = Exclude<ReportStatus, "pending">;

export default function ReportsPage() {
  const { showToast } = useToast();
  const [reports, setReports] = useState<MarketplaceReport[]>([]);
  const [selected, setSelected] = useState<MarketplaceReport | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MarketplaceReport | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ReportStatus | "all">("all");
  const [decision, setDecision] = useState<ReviewDecision>("reviewed");
  const [moderationNote, setModerationNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  const fetchReports = useCallback(async () => {
    const response = await apiClient.get<MarketplaceReport[]>(
      "/marketplace/admin/reports",
    );
    return response.data;
  }, []);

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setReports(await fetchReports());
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not load reports."));
    } finally {
      setLoading(false);
    }
  }, [fetchReports]);

  useEffect(() => {
    let active = true;
    fetchReports()
      .then((result) => {
        if (active) setReports(result);
      })
      .catch((err: unknown) => {
        if (active) setError(getApiErrorMessage(err, "Could not load reports."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetchReports]);

  const filteredReports = useMemo(() => {
    const query = search.trim().toLowerCase();
    return reports.filter((report) => {
      const target = report.listing?.title ?? report.reported_user?.displayName ?? "";
      return (
        (statusFilter === "all" || report.status === statusFilter) &&
        [
          report.reason,
          report.description ?? "",
          target,
          report.reporter.displayName,
          report.reporter.email,
        ].some((value) => value.toLowerCase().includes(query))
      );
    });
  }, [reports, search, statusFilter]);

  async function viewReport(id: string) {
    setBusy(true);
    setActionError("");
    setSelected(null);
    try {
      const response = await apiClient.get<MarketplaceReport>(
        `/marketplace/admin/reports/${id}`,
      );
      setSelected(response.data);
      setDecision(response.data.status === "pending" ? "reviewed" : response.data.status);
      setModerationNote(response.data.moderation_note ?? "");
    } catch (err) {
      setActionError(getApiErrorMessage(err, "Could not load report details."));
    } finally {
      setBusy(false);
    }
  }

  async function saveReview() {
    if (!selected) return;

    setBusy(true);
    setActionError("");
    try {
      const response = await apiClient.patch<MarketplaceReport>(
        `/marketplace/admin/reports/${selected.id}/resolve`,
        {
          status: decision,
          ...(moderationNote.trim()
            ? { moderation_note: moderationNote.trim() }
            : {}),
        },
      );
      const updatedReport: MarketplaceReport = {
        ...selected,
        ...response.data,
        reporter: response.data.reporter ?? selected.reporter,
        listing: response.data.listing ?? selected.listing,
        reported_user: response.data.reported_user ?? selected.reported_user,
        reviewer: response.data.reviewer ?? selected.reviewer,
      };
      setSelected(updatedReport);
      setReports((current) =>
        current.map((report) =>
            report.id === selected.id ? { ...report, ...updatedReport } : report,
        ),
      );
      showToast(`Report ${statusLabels[decision].toLowerCase()}.`);
    } catch (err) {
      setActionError(getApiErrorMessage(err, "Could not update the report."));
    } finally {
      setBusy(false);
    }
  }

  async function deleteReportedListing() {
    if (!deleteTarget?.listing) return;

    setBusy(true);
    setActionError("");
    try {
      await apiClient.delete(
        `/marketplace/admin/listings/${deleteTarget.listing.id}`,
      );
      setDeleteTarget(null);
      setSelected(null);
      await reload();
      showToast("Listing deleted successfully.");
    } catch (err) {
      setActionError(getApiErrorMessage(err, "Could not delete the listing."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Reports"
        description="Review user and listing reports and take moderation action."
        action={
          <button
            type="button"
            disabled={loading}
            onClick={() => void reload()}
            className="rounded-md border border-border bg-background px-3 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-50"
          >
            Refresh
          </button>
        }
      />
      <div className="mt-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            {filteredReports.length} reports found
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground"
              />
              <input
                aria-label="Search reports"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search reports..."
                className="w-full rounded-md border border-input bg-background py-2 pl-10 pr-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring sm:w-64"
              />
            </div>
            <select
              aria-label="Filter reports by status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as ReportStatus | "all")
              }
              className="rounded-md border border-input bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="all">All statuses</option>
              {Object.entries(statusLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading || error ? (
          <AdminDataNotice
            loading={loading}
            loadingLabel="Loading reports..."
            error={error}
            retry={() => void reload()}
          />
        ) : (
          <div className="overflow-x-auto rounded-lg border border-border bg-card">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-muted/40">
                <tr>
                  {["Report", "Target", "Reporter", "Status", "Submitted", "Action"].map(
                    (label) => (
                      <th
                        key={label}
                        className="px-4 py-3 text-left text-sm font-medium"
                      >
                        {label}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredReports.length ? (
                  filteredReports.map((report) => (
                    <tr key={report.id} className="align-top hover:bg-muted/20">
                      <td className="max-w-56 px-4 py-4">
                        <p className="break-words font-medium">{report.reason}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {report.listing ? "Listing" : "User"}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        {report.listing?.title ??
                          report.reported_user?.displayName ??
                          "Unavailable"}
                      </td>
                      <td className="px-4 py-4">
                        <p>{report.reporter.displayName}</p>
                        <p className="mt-1 break-all text-xs text-muted-foreground">
                          {report.reporter.email}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <AdminStatusBadge status={report.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-sm text-muted-foreground">
                        {formatDate(report.created_at)}
                      </td>
                      <td className="px-4 py-4">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void viewReport(report.id)}
                          className="font-medium text-primary hover:underline disabled:opacity-50"
                        >
                          Review
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-muted-foreground">
                      No reports found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {actionError && <AdminDataNotice error={actionError} />}

        {selected && (
          <section aria-label="Report details" className="rounded-lg border bg-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="font-serif text-xl font-semibold">Report details</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Submitted {formatDate(selected.created_at)}
                </p>
              </div>
              <AdminStatusBadge status={selected.status} />
            </div>

            <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
              <Detail label="Reason" value={selected.reason} />
              <Detail
                label="Reported listing"
                value={selected.listing?.title ?? "Not a listing report"}
              />
              <Detail
                label="Reported user"
                value={
                  selected.reported_user
                    ? `${selected.reported_user.displayName} (${selected.reported_user.email})`
                    : "No user reported"
                }
              />
              <Detail
                label="Reported by"
                value={`${selected.reporter.displayName} (${selected.reporter.email})`}
              />
              <Detail
                label="Description"
                value={selected.description || "No additional details provided."}
              />
              <Detail
                label="Previous moderation note"
                value={selected.moderation_note || "None"}
              />
            </dl>

            <div className="mt-6 grid gap-3 border-t pt-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto] sm:items-end">
              <label className="grid gap-1.5 text-sm font-medium">
                Decision
                <select
                  value={decision}
                  onChange={(event) =>
                    setDecision(event.target.value as ReviewDecision)
                  }
                  className="rounded-md border border-input bg-background px-3 py-2 font-normal text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {Object.entries(decisionLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1.5 text-sm font-medium">
                Moderation note
                <textarea
                  rows={2}
                  value={moderationNote}
                  onChange={(event) => setModerationNote(event.target.value)}
                  className="w-full min-w-0 max-w-full resize-none rounded-md border border-input bg-background px-3 py-2 font-normal text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </label>
              <button
                type="button"
                disabled={busy}
                onClick={() => void saveReview()}
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
              >
                {busy ? "Saving..." : "Save review"}
              </button>
            </div>

            {selected.listing && (
              <div className="mt-5 border-t pt-4">
                {deleteTarget?.id === selected.id ? (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-destructive">
                      Delete “{selected.listing.title}”? This cannot be undone.
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setDeleteTarget(null)}
                        className="rounded-md border px-3 py-2 text-sm disabled:opacity-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void deleteReportedListing()}
                        className="rounded-md bg-destructive px-3 py-2 text-sm font-medium text-destructive-foreground disabled:opacity-50"
                      >
                        {busy ? "Deleting..." : "Confirm delete"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setDeleteTarget(selected)}
                    className="inline-flex items-center gap-2 rounded-md border border-destructive/40 px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/5 disabled:opacity-50"
                  >
                    <Trash2 aria-hidden="true" className="size-4" />
                    Delete reported listing
                  </button>
                )}
              </div>
            )}
          </section>
        )}
      </div>
    </>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="mt-1 break-words">{value}</dd>
    </div>
  );
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Unknown date"
    : date.toLocaleString("en-GB", { timeZone: "Asia/Dhaka" });
}