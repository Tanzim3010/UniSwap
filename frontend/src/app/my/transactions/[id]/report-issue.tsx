"use client";

import { useState, type SubmitEvent } from "react";
import { useToast } from "@/components/toast-provider";
import { marketplaceApi } from "@/lib/marketplace-api";
import { outlineButton, primaryButton } from "@/components/marketplace/deal-card";

type Props = { transactionId: string; participantId: string; name: string };

export function ReportIssue({ transactionId, participantId, name }: Props) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [sent, setSent] = useState(false);
  const { showToast } = useToast();

  async function report(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const reason = String(new FormData(event.currentTarget).get("reason")).trim();
    if (!reason || saving) return;
    setSaving(true);
    try {
      await marketplaceApi(`/users/${participantId}/reports`, {
        method: "POST",
        body: JSON.stringify({ reason, description: "Transaction " + transactionId }),
      });
      setSent(true);
      setOpen(false);
      showToast("Issue reported to the moderation team.");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Report failed.", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <button
        className="cursor-pointer text-sm font-semibold text-muted-foreground hover:text-primary"
        disabled={sent}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {sent ? "Issue reported" : "Report an issue"}
      </button>
      {open && (
        <form onSubmit={report} className="mt-4 space-y-3 rounded-lg border bg-card p-4 text-sm">
          <label className="block font-semibold" htmlFor="issue-reason">Report a problem with {name}</label>
          <textarea
            id="issue-reason" name="reason" required maxLength={1000} rows={3}
            className="w-full rounded-md border bg-background p-3"
            placeholder="Describe what happened during the handoff"
          />
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={saving} className={primaryButton}>
              {saving ? "Sending…" : "Send report"}
            </button>
            <button type="button" className={outlineButton} disabled={saving} onClick={() => setOpen(false)}>Close</button>
          </div>
        </form>
      )}
    </>
  );
}
