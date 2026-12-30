"use client";

import { AlertCircle, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ReportStatus, UserStatus } from "@/types/api";

const statusLabels: Record<UserStatus | ReportStatus, string> = {
  ACTIVE: "Active",
  SUSPENDED: "Suspended",
  PENDING: "Pending",
  pending: "Pending",
  reviewed: "Reviewed",
  resolved: "Resolved",
  rejected: "Rejected",
};

const statusClasses: Record<UserStatus | ReportStatus, string> = {
  ACTIVE:
    "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  SUSPENDED: "bg-destructive/10 text-destructive",
  PENDING: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  pending: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  reviewed: "bg-primary/10 text-primary",
  resolved: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  rejected: "bg-muted text-muted-foreground",
};

export function AdminAvatar({
  name,
  large = false,
}: {
  name: string;
  large?: boolean;
}) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full bg-secondary font-medium text-secondary-foreground ${
        large ? "size-12 text-base" : "size-9 text-sm"
      }`}
    >
      {initials || "?"}
    </span>
  );
}

export function AdminStatusBadge({
  status,
}: {
  status: UserStatus | ReportStatus;
}) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusClasses[status]}`}
    >
      {statusLabels[status]}
    </span>
  );
}

export function AdminDataNotice({
  loading = false,
  loadingLabel = "Loading...",
  error = "",
  retry,
}: {
  loading?: boolean;
  loadingLabel?: string;
  error?: string;
  retry?: () => void;
}) {
  return (
    <div
      role={error ? "alert" : "status"}
      className={`flex flex-wrap items-center gap-3 rounded-lg border p-4 text-sm ${
        error
          ? "border-destructive/30 bg-destructive/5 text-destructive"
          : "border-border bg-card text-muted-foreground"
      }`}
    >
      {loading ? (
        <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
      ) : error ? (
        <AlertCircle aria-hidden="true" className="size-4 shrink-0" />
      ) : null}
      <span className="min-w-0 flex-1">
        {loading ? loadingLabel : error || "No data available."}
      </span>
      {error && retry && (
        <Button type="button" variant="outline" size="sm" onClick={retry}>
          Try again
        </Button>
      )}
    </div>
  );
}
