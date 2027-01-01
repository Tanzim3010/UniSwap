"use client";

import { useState, useTransition } from "react";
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
type Action = keyof typeof actions;

type Props = {
  id: string;
  options: Action[];
};

export function DealActions({ id, options }: Props) {
  const [pending, setPending] = useState<Action | null>(null);
  const [refreshing, startTransition] = useTransition();
  const { showToast } = useToast();
  const router = useRouter();

  async function handleAction(action: Action) {
    if (pending || refreshing) return;
    if (action === "complete" && !window.confirm("Confirm that the buyer has received the item?")) return;
    if (action === "cancel" && !window.confirm("Cancel this reservation and release the item?")) return;

    if (action === "withdraw" && !window.confirm("Withdraw your pending offer?")) return;

    const resource = action === "complete" || action === "cancel" ? "transactions" : "offers";
    setPending(action);
    try {
      await marketplaceApi(`/${resource}/${id}/${action}`, {
        method: "PATCH",
        body: JSON.stringify({}),
      });
      showToast(actions[action].success);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Unable to update this item.", "error");
    } finally {
      startTransition(() => router.refresh());
      setPending(null);
    }
  }

  return options.map((action) => {
    let style = "cursor-pointer px-3 py-2 text-sm font-semibold text-muted-foreground hover:text-foreground disabled:opacity-50";
    if (action === "accept" || action === "complete") style = primaryButton;
    if (action === "reject") style = outlineButton;
    return (
      <button
        key={action}
        type="button"
        className={style}
        disabled={pending !== null || refreshing}
        onClick={() => handleAction(action)}
      >
        {pending === action ? "Updating…" : actions[action].label}
      </button>
    );
  });
}
