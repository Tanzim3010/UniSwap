"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, type SubmitEvent } from "react";
import { CheckCircle2, ChevronLeft, Flag, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { DataNotice, inputClass, primaryClass, secondaryClass } from "@/components/account/account-ui";
import { accountApi } from "@/lib/account-api";
import { useToast } from "@/components/toast-provider";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const reasons = ["Misleading listing", "Spam or scam", "Inappropriate content", "Harassment", "Prohibited item", "Other"];

export default function SubmitReportPage() {
  const params = useSearchParams();
  const listingId = params.get("listingId") ?? "";
  const reportedUserId = params.get("reportedUserId") ?? "";
  const [target, setTarget] = useState<"listing" | "user">(reportedUserId && !listingId ? "user" : "listing");
  const [id, setId] = useState(listingId || reportedUserId);
  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const { showToast } = useToast();
  const lockedToUser = !!reportedUserId && !listingId;
  const [verifiedUserId, setVerifiedUserId] = useState("");
  const checkingTarget = lockedToUser && verifiedUserId !== reportedUserId;

  useEffect(() => {
    if (!lockedToUser) return;
    let active = true;
    accountApi<{ id: string }>("/users/me")
      .then((currentUser) => {
        if (active && currentUser.id === reportedUserId) {
          setError("You cannot report yourself.");
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Unable to verify the report target.");
          setVerifiedUserId(reportedUserId);
        }
      })
      .finally(() => {
        if (active) setVerifiedUserId(reportedUserId);
      });
    return () => {
      active = false;
    };
  }, [lockedToUser, reportedUserId]);

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (error) return;
    if (!UUID.test(id.trim())) {
      setError("Enter a valid listing or user ID.");
      return;
    }
    if (!reason) {
      setError("Select a reason for your report.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      await accountApi("/reports", {
        method: "POST",
        body: JSON.stringify({
          reason,
          ...(target === "listing" ? { listingId: id.trim() } : { reportedUserId: id.trim() }),
          ...(description.trim() ? { description: description.trim() } : {}),
        }),
      });
      setSubmitted(true);
      showToast("Report submitted successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to submit report.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-7 md:px-6 md:py-9">
      <Link href={target === "listing" && UUID.test(id) ? `/listings/${id}` : "/listings"} className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary"><ChevronLeft className="size-4" />Back to listings</Link>
      <PageHeader title="Submit a report" description="Help keep the UniSwap community safe and trustworthy." />
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-start">
        {submitted ? (
          <div className="rounded-lg border bg-card p-7">
            <CheckCircle2 className="mb-4 size-9 text-primary" />
            <h2 className="font-serif text-xl font-semibold">Report submitted</h2>
            <p className="mt-2 text-sm text-muted-foreground">Thank you. The moderation team will review your report.</p>
            <Link href="/listings" className={`${primaryClass} mt-5`}>Browse listings</Link>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-5 rounded-lg border bg-card p-5 sm:p-7">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block space-y-2 text-sm font-medium">
                <span>Report type</span>
                {lockedToUser ? (
                  <input className={inputClass} value="User" readOnly />
                ) : (
                  <select className={inputClass} value={target} onChange={(event) => {
                    const next = event.target.value as "listing" | "user";
                    setTarget(next);
                    setId(next === "listing" ? listingId : reportedUserId);
                  }}>
                    <option value="listing">Listing</option>
                    <option value="user">User</option>
                  </select>
                )}
              </label>
              <label className="block space-y-2 text-sm font-medium">
                <span>{target === "listing" ? "Listing ID" : "Reported user ID"}</span>
                <input className={inputClass} value={id} readOnly={lockedToUser} onChange={(event) => setId(event.target.value)} placeholder="Enter the UUID" required />
              </label>
            </div>
            <label className="block space-y-2 text-sm font-medium">
              <span>Reason</span>
              <select className={inputClass} value={reason} onChange={(event) => setReason(event.target.value)} required>
                <option value="" disabled>Select a reason</option>
                {reasons.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label className="block space-y-2 text-sm font-medium">
              <span>Details <span className="font-normal text-muted-foreground">(optional)</span></span>
              <textarea rows={6} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Tell us more about the issue..." className="w-full min-w-0 max-w-full resize-none rounded-md border border-input bg-card p-3 text-sm focus-visible:outline-2 focus-visible:outline-ring" />
            </label>
            {error && <DataNotice error={error} />}
            <div className="flex flex-wrap justify-end gap-2 border-t pt-5">
              <Link href="/listings" className={secondaryClass}>Cancel</Link>
              <button type="submit" disabled={saving || checkingTarget || !!error} className={primaryClass}><Flag className="size-4" />{saving ? "Submitting..." : "Submit report"}</button>
            </div>
          </form>
        )}
        <aside className="rounded-lg border bg-secondary p-5">
          <h2 className="flex items-center gap-2 font-semibold"><ShieldCheck className="size-5 text-primary" />Reporting guidelines</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
            <li>Report misleading listings, suspicious activity or inappropriate behavior.</li>
            <li>Include relevant and accurate details to help moderators review the issue.</li>
            <li>For a listing, its ID is the final part of the listing details page URL.</li>
          </ul>
        </aside>
      </div>
    </main>
  );
}
