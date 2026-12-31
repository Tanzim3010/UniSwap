"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type SubmitEvent } from "react";
import { BadgeCheck, ChevronLeft } from "lucide-react";
import {
  Avatar,
  DataNotice,
  inputClass,
  primaryClass,
  secondaryClass,
} from "@/components/account/account-ui";
import { PageHeader } from "@/components/page-header";
import { useToast } from "@/components/toast-provider";
import { accountApi, useAccountData } from "@/lib/account-api";
import { apiClient, getApiErrorMessage } from "@/lib/api-client";
import type { User } from "@/types/api";

export default function EditProfilePage() {
  const { data: user, loading, error, reload } = useAccountData<User>("/users/me");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [avatarDraft, setAvatarDraft] = useState<string | null | undefined>(undefined);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const currentAvatar = avatarDraft !== undefined ? avatarDraft : (user?.avatarUrl ?? null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [currentPasswordFocused, setCurrentPasswordFocused] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordFocused, setNewPasswordFocused] = useState(false);
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [confirmPasswordFocused, setConfirmPasswordFocused] = useState(false);
  const router = useRouter();
  const { showToast } = useToast();

  async function handleAvatarUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setSaveError("");
    setUploadingAvatar(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await apiClient.post<{ url: string }>(
        "/users/me/avatar",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      setAvatarDraft(res.data.url);
      showToast("Photo uploaded — click Save changes to keep it.");
    } catch (err) {
      setSaveError(getApiErrorMessage(err, "Could not upload profile photo."));
    } finally {
      setUploadingAvatar(false);
    }
  }

  async function save(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || saving || uploadingAvatar) return;

    const avatarChanged =
      avatarDraft !== undefined && avatarDraft !== (user.avatarUrl ?? null);
    const formData = new FormData(event.currentTarget);
    const displayName = String(formData.get("displayName") ?? "").trim();
    const changingPassword = Boolean(
      currentPassword || newPassword || confirmNewPassword,
    );

    if (displayName.length < 2) {
      setSaveError("Display name must have at least two characters.");
      return;
    }

    if (changingPassword && !currentPassword) {
      setSaveError("Enter your current password to change it.");
      return;
    }
    if (changingPassword && newPassword.length < 8) {
      setSaveError("New password must be at least 8 characters.");
      return;
    }
    if (changingPassword && newPassword !== confirmNewPassword) {
      setSaveError("New password and confirmation do not match.");
      return;
    }

    const update: {
      displayName?: string;
      avatarUrl?: string | null;
      currentPassword?: string;
      newPassword?: string;
    } = {};
    if (displayName !== user.displayName) update.displayName = displayName;
    if (avatarChanged) update.avatarUrl = avatarDraft;
    if (changingPassword) {
      update.currentPassword = currentPassword;
      update.newPassword = newPassword;
    }

    if (Object.keys(update).length === 0) {
      router.push("/profile");
      return;
    }

    setSaving(true);
    setSaveError("");
    try {
      await accountApi<User>("/users/me", {
        method: "PATCH",
        body: JSON.stringify(update),
      });
      setAvatarDraft(undefined);
      setCurrentPassword("");
      setCurrentPasswordFocused(false);
      setNewPassword("");
      setNewPasswordFocused(false);
      setConfirmNewPassword("");
      setConfirmPasswordFocused(false);
      const profileChanged = displayName !== user.displayName || avatarChanged;
      showToast(
        changingPassword && profileChanged
          ? "Profile and password updated successfully."
          : changingPassword
            ? "Password updated successfully."
            : "Profile updated successfully.",
      );
      router.push("/profile");
      router.refresh();
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Unable to update profile.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-7 md:px-6 md:py-9">
      <Link
        href="/profile"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary"
      >
        <ChevronLeft aria-hidden="true" className="size-4" />
        Back to profile
      </Link>
      <PageHeader
        title="Edit profile"
        description="Update your profile information."
      />
      <div className="mt-6">
        {loading || error || !user ? (
          <DataNotice
            loading={loading}
            error={error}
            retry={() => void reload()}
          />
        ) : user.role !== "USER" ? (
          <div className="rounded-lg border border-border bg-card p-6 text-sm">
            <p>Administrator accounts cannot edit profile information.</p>
            <Link
              href="/admin/statistics"
              className="mt-3 inline-block font-semibold text-primary underline"
            >
              Return to admin panel
            </Link>
          </div>
        ) : (
          <form
            onSubmit={save}
            autoComplete="off"
            className="space-y-6 rounded-lg border border-border bg-card p-5 text-card-foreground sm:p-7"
          >
            <div>
              <h2 className="mb-3 text-sm font-semibold">Profile</h2>
              <div className="flex flex-wrap items-center gap-4 border-b border-border pb-5">
                <Avatar name={user.displayName} src={currentAvatar} large />
                <div className="min-w-0 flex-1">
                  <p className="break-words font-semibold">{user.displayName}</p>
                  <p className="mt-1 break-all text-sm text-muted-foreground">
                    {user.email}
                  </p>
                  {user.isVerified && (
                    <p className="mt-1 inline-flex items-center gap-1 text-xs text-primary">
                      <BadgeCheck aria-hidden="true" className="size-3.5" />
                      Verified email
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <label
                      className={`inline-flex items-center rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted ${
                        uploadingAvatar || saving
                          ? "cursor-not-allowed opacity-50"
                          : "cursor-pointer"
                      }`}
                    >
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        disabled={uploadingAvatar || saving}
                        onChange={handleAvatarUpload}
                        className="sr-only"
                      />
                      {uploadingAvatar
                        ? "Uploading..."
                        : currentAvatar
                          ? "Change photo"
                          : "Add photo"}
                    </label>
                    {currentAvatar && (
                      <button
                        type="button"
                        disabled={uploadingAvatar || saving}
                        onClick={() => setAvatarDraft(null)}
                        className="rounded-md px-2.5 py-1.5 text-xs font-medium text-destructive hover:bg-muted disabled:opacity-50 cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <label className="block space-y-2 text-sm font-medium">
              <span>Display name</span>
              <input
                name="displayName"
                type="text"
                required
                minLength={2}
                defaultValue={user.displayName}
                autoComplete="name"
                disabled={saving}
                aria-invalid={Boolean(saveError)}
                onChange={() => setSaveError("")}
                className={inputClass}
              />
            </label>

            <label className="block space-y-2 text-sm font-medium">
              <span>Email address</span>
              <input
                type="email"
                value={user.email}
                readOnly
                aria-readonly="true"
                autoComplete="off"
                className={`${inputClass} bg-muted text-muted-foreground`}
              />
              <span className="block text-xs font-normal text-muted-foreground">
                Your registered email cannot be changed here.
              </span>
            </label>

            <section className="space-y-4 border-t border-border pt-5">
              <div>
                <h2 className="text-sm font-semibold">Change password</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Enter your current password to set a new one.
                </p>
              </div>
              <label className="block space-y-2 text-sm font-medium">
                <span>Current password</span>
                <input
                  type="password"
                  autoComplete="off"
                  value={currentPassword}
                  readOnly={!currentPasswordFocused}
                  onFocus={() => setCurrentPasswordFocused(true)}
                  onChange={(event) => {
                    setCurrentPassword(event.target.value);
                    setSaveError("");
                  }}
                  disabled={saving}
                  className={inputClass}
                />
              </label>
              <label className="block space-y-2 text-sm font-medium">
                <span>New password</span>
                <input
                  type="password"
                  autoComplete="off"
                  minLength={8}
                  maxLength={100}
                  value={newPassword}
                  readOnly={!newPasswordFocused}
                  onFocus={() => setNewPasswordFocused(true)}
                  onChange={(event) => {
                    setNewPassword(event.target.value);
                    setSaveError("");
                  }}
                  disabled={saving}
                  className={inputClass}
                />
              </label>
              <label className="block space-y-2 text-sm font-medium">
                <span>Confirm new password</span>
                <input
                  type="password"
                  autoComplete="off"
                  value={confirmNewPassword}
                  readOnly={!confirmPasswordFocused}
                  onFocus={() => setConfirmPasswordFocused(true)}
                  onChange={(event) => {
                    setConfirmNewPassword(event.target.value);
                    setSaveError("");
                  }}
                  disabled={saving}
                  className={inputClass}
                />
              </label>
            </section>

            {saveError && <DataNotice error={saveError} />}
            <div className="flex justify-end gap-2 border-t border-border pt-5">
              <Link
                href="/profile"
                aria-disabled={saving}
                className={`${secondaryClass} ${saving ? "pointer-events-none opacity-50" : ""}`}
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={saving || uploadingAvatar}
                className={primaryClass}
              >
                {saving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}