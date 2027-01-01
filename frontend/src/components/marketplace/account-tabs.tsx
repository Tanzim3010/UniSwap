import Link from "next/link";

const tabs = [
  { key: "listings", label: "My Listings", href: "/my/listings" },
  { key: "offers", label: "My Offers", href: "/my/offers" },
  { key: "received", label: "Offers Received", href: "/my/offers/received" },
  { key: "transactions", label: "Transactions", href: "/my/transactions" },
] as const;

type Tab = (typeof tabs)[number]["key"];

export function AccountTabs({ active }: { active: Tab }) {
  return (
    <nav aria-label="My account" className="flex flex-wrap gap-2">
      {tabs.map(({ key, label, href }) => (
        <Link
          key={key}
          href={href}
          aria-current={key === active ? "page" : undefined}
          className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
            key === active
              ? "border-primary bg-primary text-primary-foreground"
              : "border-input bg-card hover:border-primary hover:bg-muted"
          }`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
