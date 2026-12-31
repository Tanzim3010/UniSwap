"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import {
  AdminAvatar,
  AdminDataNotice,
  AdminStatusBadge,
} from "@/components/admin/admin-ui";
import { PageHeader } from "@/components/page-header";
import { useToast } from "@/components/toast-provider";
import { apiClient, getApiErrorMessage } from "@/lib/api-client";
import type { Role, User, UserStatus } from "@/types/api";
import { listingDate } from "@/types/marketplace";

const roleLabels: Record<Role, string> = {
  USER: "User",
  ADMIN: "Admin",
  SUPER_ADMIN: "Super Admin",
};

const statusLabels: Record<UserStatus, string> = {
  ACTIVE: "Active",
  SUSPENDED: "Suspended",
  PENDING: "Pending",
};

const secondaryClass =
  "rounded-md border px-4 py-2 text-sm font-medium disabled:opacity-50";

export default function UsersPage() {
  const { showToast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentUserError, setCurrentUserError] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [selected, setSelected] = useState<User | null>(null);
  const [confirm, setConfirm] = useState<User | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");

  const fetchUsers = useCallback(async () => {
    const response = await apiClient.get<User[]>("/marketplace/admin/users");
    return response.data;
  }, []);

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setUsers(await fetchUsers());
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not load users."));
    } finally {
      setLoading(false);
    }
  }, [fetchUsers]);

  useEffect(() => {
    let active = true;
    fetchUsers()
      .then((result) => {
        if (active) setUsers(result);
      })
      .catch((err: unknown) => {
        if (active) setError(getApiErrorMessage(err, "Could not load users."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    apiClient
      .get<User>("/marketplace/users/me")
      .then((response) => {
        if (active) setCurrentUser(response.data);
      })
      .catch((err: unknown) => {
        if (active) {
          setCurrentUser(null);
          setCurrentUserError(
            getApiErrorMessage(err, "Could not verify the current user."),
          );
        }
      });

    return () => {
      active = false;
    };
  }, [fetchUsers]);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter(
      (user) =>
        (statusFilter === "all" || user.status === statusFilter) &&
        (roleFilter === "all" || user.role === roleFilter) &&
        [user.displayName, user.email, user.id].some((value) =>
          value.toLowerCase().includes(query),
        ),
    );
  }, [users, statusFilter, roleFilter, search]);

  async function viewUser(id: string) {
    setBusy(true);
    setActionError("");
    setSelected(null);
    try {
      const response = await apiClient.get<User>(`/marketplace/admin/users/${id}`);
      setSelected(response.data);
    } catch (err) {
      setActionError(getApiErrorMessage(err, "Could not load user details."));
    } finally {
      setBusy(false);
    }
  }

  async function changeStatus() {
    if (!confirm) return;

    const action = confirm.status === "ACTIVE" ? "suspend" : "activate";
    setBusy(true);
    setActionError("");
    try {
      await apiClient.patch(`/marketplace/admin/users/${confirm.id}/${action}`, {});
      setConfirm(null);
      setSelected(null);
      await reload();
      showToast(
        action === "suspend"
          ? "User suspended successfully."
          : "User activated successfully.",
      );
    } catch (err) {
      setActionError(getApiErrorMessage(err, "Could not change user status."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Users"
        description="Manage users of the application and accounts."
      />
      <div className="mt-6 space-y-4">
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          <p className="text-sm text-muted-foreground">
            {filteredUsers.length} users found
          </p>
          <div className="flex flex-col items-center gap-4 md:flex-row">
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground"
              />
              <input
                aria-label="Search users"
                type="text"
                placeholder="Search users..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="rounded-md border border-input bg-background py-2 pl-10 pr-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-md border border-input bg-background px-4 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="all">All Statuses</option>
              {Object.entries(statusLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by role"
              value={roleFilter}
              onChange={(event) => setRoleFilter(event.target.value)}
              className="rounded-md border border-input bg-background px-4 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="all">All Roles</option>
              {Object.entries(roleLabels).map(([value, label]) => (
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
            loadingLabel="Loading users..."
            error={error}
            retry={() => void reload()}
          />
        ) : (
          <div className="overflow-x-auto rounded-lg border border-border bg-card">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-muted/40">
                <tr>
                  {["User", "Role", "Status", "Verified", "Joined", "Actions"].map(
                    (label) => (
                      <th key={label} className="px-4 py-3 text-left font-medium">
                        {label}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredUsers.length ? (
                  filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-muted/30">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <AdminAvatar name={user.displayName} />
                          <div className="min-w-0">
                            <p className="max-w-48 break-words font-medium">
                              {user.displayName}
                            </p>
                            <p className="mt-1 max-w-56 break-all text-xs text-muted-foreground">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4">
                        {roleLabels[user.role]}
                      </td>
                      <td className="px-4 py-4">
                        <AdminStatusBadge status={user.status} />
                      </td>
                      <td className="px-4 py-4 text-muted-foreground">
                        {user.isVerified ? "Yes" : "No"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-muted-foreground">
                        {listingDate(user.createdAt)}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3 whitespace-nowrap">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void viewUser(user.id)}
                            className="font-medium text-primary hover:underline disabled:opacity-50"
                          >
                            View
                          </button>
                          {user.id !== currentUser?.id && (
                            <button
                              type="button"
                              disabled={busy || !currentUser}
                              onClick={() => {
                                setConfirm(user);
                                setActionError("");
                              }}
                              className={`font-medium hover:underline disabled:opacity-50 ${
                                user.status === "ACTIVE"
                                  ? "text-destructive"
                                  : "text-primary"
                              }`}
                            >
                              {user.status === "ACTIVE" ? "Suspend" : "Activate"}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="p-8 text-center text-muted-foreground"
                    >
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {currentUserError && <AdminDataNotice error={currentUserError} />}
        {actionError && !confirm && <AdminDataNotice error={actionError} />}
        {selected && (
          <section
            aria-label="User details"
            className="rounded-lg border bg-card p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-xl font-semibold">User details</h2>
              <button
                type="button"
                aria-label="Close user details"
                onClick={() => setSelected(null)}
              >
                <X className="size-5 text-muted-foreground" />
              </button>
            </div>
            <div className="mt-4 flex items-center gap-3">
              <AdminAvatar name={selected.displayName} large />
              <div>
                <p className="font-semibold">{selected.displayName}</p>
                <p className="break-all text-sm text-muted-foreground">
                  {selected.email}
                </p>
              </div>
            </div>
            <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">User ID</dt>
                <dd className="mt-1 break-all">{selected.id}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Role</dt>
                <dd className="mt-1">{roleLabels[selected.role]}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Account status</dt>
                <dd className="mt-1">
                  <AdminStatusBadge status={selected.status} />
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Email verified</dt>
                <dd className="mt-1">{selected.isVerified ? "Yes" : "No"}</dd>
              </div>
            </dl>
          </section>
        )}

        {confirm && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-status-title"
            aria-describedby="confirm-status-description"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          >
            <div className="w-full max-w-sm rounded-lg border border-border bg-card p-6 shadow-lg">
              <h2
                id="confirm-status-title"
                className="font-serif text-xl font-semibold"
              >
                {confirm.status === "ACTIVE" ? "Suspend user?" : "Activate user?"}
              </h2>
              <p
                id="confirm-status-description"
                className="mt-2 text-sm text-muted-foreground"
              >
                Change the account status of <strong>{confirm.displayName}</strong>{" "}
                ({confirm.email})?
              </p>
              {actionError && (
                <p role="alert" className="mt-3 text-sm text-destructive">
                  {actionError}
                </p>
              )}
              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setConfirm(null);
                    setActionError("");
                  }}
                  className={secondaryClass}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void changeStatus()}
                  className={`rounded-md px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50 ${
                    confirm.status === "ACTIVE"
                      ? "bg-destructive"
                      : "bg-primary"
                  }`}
                >
                  {busy ? "Updating..." : "Confirm"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
