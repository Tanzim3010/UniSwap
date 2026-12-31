import type { UserStatus } from "@/types/api";

const statusLabels: Record<UserStatus, string> = {
  ACTIVE: "Active",
  SUSPENDED: "Suspended",
  PENDING: "Pending",
};

const statusStyles: Record<UserStatus, string> = {
  ACTIVE: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  SUSPENDED: "bg-destructive/10 text-destructive",
  PENDING: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
};

export const primaryClass =
  "inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-50";

export const secondaryClass =
  "inline-flex items-center justify-center gap-2 rounded-md border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted";

export const inputClass =
  "w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring";

export function Avatar({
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
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-secondary font-medium text-secondary-foreground ${
        large ? "size-12 text-base" : "size-9 text-sm"
      }`}
    >
      {initials || "?"}
    </span>
  );
}

export function StatusBadge({ status }: { status: UserStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[status]}`}
    >
      {statusLabels[status]}
    </span>
  );
}

export function DataNotice({
  loading = false,
  error = "",
  retry,
}: {
  loading?: boolean;
  error?: string;
  retry?: () => void;
}) {
  return (
    <div
      role={error ? "alert" : "status"}
      className={`rounded-lg border p-4 text-sm ${
        error
          ? "border-destructive/30 bg-destructive/5 text-destructive"
          : "border-border bg-card text-muted-foreground"
      }`}
    >
      <span>{loading ? "Loading..." : error || "No data available."}</span>
      {error && retry && (
        <button
          type="button"
          onClick={retry}
          className="ml-3 font-medium text-primary hover:underline"
        >
          Retry
        </button>
      )}
    </div>
  );
}
