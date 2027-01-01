"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { marketplaceApi } from "@/lib/marketplace-api";
import { useToast } from "@/components/toast-provider";
import { primaryButton, outlineButton } from "./deal-card";

const actions = {
  withdraw: { label: "Withdraw offer", success: "Offer withdrawn." },
  reject: { label: "Decline", success: "Offer declined." },
  accept: { label: "Accept offer", success: "Offer accepted. Transaction created." },
  complete: { label: "Mark as completed", success: "Handoff completed." },
  cancel: { label: "Cancel transaction", success: "Transaction cancelled." },
};
const confirmations = {
  complete: {
    title: "Mark transaction as completed?",
    description: "Confirm that the buyer has received the item. The listing will be marked as sold.",
    dismiss: "Go back",
  },
  cancel: {
    title: "Cancel this transaction?",
    description: "The reservation will be cancelled and the listing will become available again.",
    dismiss: "Keep transaction",
  },
  withdraw: {
    title: "Withdraw this offer?",
    description: "The seller will no longer be able to accept this offer.",
    dismiss: "Keep offer",
  },
};

type Action = keyof typeof actions;
type Confirmation = keyof typeof confirmations;

function needsConfirmation(action: Action): action is Confirmation {
  return action === "complete" || action === "cancel" || action === "withdraw";
}

type DialogProps = {
  action: Confirmation;
  busy: boolean;
  error: string;
  onDismiss: () => void;
  onConfirm: () => void;
};

function ConfirmationDialog({ action, busy, error, onDismiss, onConfirm }: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const labelId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  function dismiss() {
    dialogRef.current?.close();
    onDismiss();
  }

  const copy = confirmations[action];
  const confirmClass = action === "complete"
    ? primaryButton
    : "cursor-pointer rounded-lg bg-destructive px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={labelId}
      aria-describedby={descriptionId}
      aria-busy={busy}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-lg border border-border bg-card p-6 text-foreground shadow-lg backdrop:bg-black/60"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) dismiss();
      }}
    >
      <h2 id={labelId} className="font-serif text-lg font-bold">{copy.title}</h2>
      <p id={descriptionId} className="mt-2 text-sm text-muted-foreground">{copy.description}</p>
      {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <button type="button" className={outlineButton} disabled={busy} onClick={dismiss}>{copy.dismiss}</button>
        <button type="button" className={confirmClass} disabled={busy} onClick={onConfirm}>
          {busy ? "Updating…" : actions[action].label}
        </button>
      </div>
    </dialog>
  );
}

type Props = { id: string; options: Action[] };

export function DealActions({ id, options }: Props) {
  const [pending, setPending] = useState<Action | null>(null);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [dialogError, setDialogError] = useState("");
  const confirmationTrigger = useRef<HTMLButtonElement>(null);
  const [refreshing, startTransition] = useTransition();
  const { showToast } = useToast();
  const router = useRouter();
  const busy = pending !== null || refreshing;

  async function handleAction(action: Action) {
    if (busy) return;
    const resource = action === "complete" || action === "cancel" ? "transactions" : "offers";
    setPending(action);
    setDialogError("");
    try {
      await marketplaceApi(`/${resource}/${id}/${action}`, {
        method: "PATCH",
        body: JSON.stringify({}),
      });
      showToast(actions[action].success);
      setConfirmation(null);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to update this item.";
      if (confirmation) setDialogError(message);
      else showToast(message, "error");
    } finally {
      startTransition(() => router.refresh());
      setPending(null);
    }
  }

  return (
    <>
      {options.map((action) => {
        let style = "cursor-pointer px-3 py-2 text-sm font-semibold text-muted-foreground hover:text-foreground disabled:opacity-50";
        if (action === "accept" || action === "complete") style = primaryButton;
        if (action === "reject") style = outlineButton;
        return (
          <button
            key={action}
            type="button"
            className={style}
            disabled={busy}
            onClick={(event) => {
              if (needsConfirmation(action)) {
                confirmationTrigger.current = event.currentTarget;
                setDialogError("");
                setConfirmation(action);
              } else {
                void handleAction(action);
              }
            }}
          >
            {pending === action ? "Updating…" : actions[action].label}
          </button>
        );
      })}
      {confirmation && (
        <ConfirmationDialog
          action={confirmation}
          busy={busy}
          error={dialogError}
          onDismiss={() => {
            setConfirmation(null);
            confirmationTrigger.current?.focus();
          }}
          onConfirm={() => handleAction(confirmation)}
        />
      )}
    </>
  );
}
