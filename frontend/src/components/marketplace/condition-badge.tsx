import { conditionLabel, type ListingCondition } from "@/types/api";

const conditionBadgeClass: Record<ListingCondition, string> = {
  NEW: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300",
  LIKE_NEW: "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300",
  GOOD: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  FAIR: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300",
};

export function ConditionBadge({ condition, className = "" }: { condition: ListingCondition; className?: string }) {
  return <span className={`${conditionBadgeClass[condition]} ${className}`}>{conditionLabel(condition)}</span>;
}
