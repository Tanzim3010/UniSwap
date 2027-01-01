"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, ChevronDown, LogOut } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { useToast } from "@/components/toast-provider";
import { isAdminRole, type User } from "@/types/api";
import { apiClient } from "@/lib/api-client";


function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function Navbar({ user }: { user: User | null }) {

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/listings", label: "Browse Listings" },
    user
      ? { href: "/my/listings", label: "My Listings" }
      : { href: "/how-it-works", label: "How it works" },
  ];

  const pathname = usePathname();
  const router = useRouter();
  const { showToast } = useToast();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  async function handleLogout() {
    setMenuOpen(false);
    await apiClient.post("/auth/logout");
    showToast("Logged out successfully.");
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-4 md:px-6">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="flex items-baseline gap-1.5 whitespace-nowrap shrink-0"
          >
            <span className="font-serif text-lg min-[360px]:text-xl font-bold tracking-tight text-foreground">
              UniSwap
            </span>
            <span className="hidden min-[410px]:inline text-[10px] font-semibold tracking-wider text-accent-foreground">
              AIUB
            </span>
          </Link>

          <nav className="hidden items-center gap-6 lg:flex">
            {navLinks.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`whitespace-nowrap shrink-0 border-b-2 py-1 text-sm font-medium transition-colors ${
                    active
                      ? "border-primary text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <ThemeToggle />

          {(!user || !isAdminRole(user.role)) && (
            <Link
              href="/listings/new"
              className="whitespace-nowrap shrink-0 rounded-md bg-primary px-2.5 py-2 sm:px-3.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 sm:text-sm"
            >
              Post a listing
            </Link>
          )}

          {user ? (
            isAdminRole(user.role) && pathname === "/profile" ? (
              <Link
                href="/admin"
                className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-card px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                <ArrowLeft aria-hidden="true" className="size-4" />
                <span>Back to Admin</span>
              </Link>
            ) : (
            <div ref={menuRef} className="relative">
              <button
                type="button"
                aria-label="Account menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((prev) => !prev)}
                className="inline-flex h-9 items-center gap-2 rounded-full border border-border bg-card pl-1 pr-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted cursor-pointer"
              >
                {user.avatarUrl ? (
                  <img
                      src={user.avatarUrl}
                      alt={user.displayName}
                      referrerPolicy="no-referrer"
                      className="h-7 w-7 rounded-full object-cover"
                    />
                  ) : (
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">
                      {getInitials(user.displayName)}
                    </span>
                )}
                <span className="hidden max-w-24 truncate sm:inline">
                  {user.displayName.split(" ")[0]}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-lg border border-border bg-card py-1 shadow-md">
                  <Link
                    href="/my/listings"
                    onClick={() => setMenuOpen(false)}
                    className="block px-3.5 py-2 text-sm text-foreground hover:bg-muted lg:hidden"
                  >
                    My Listings
                  </Link>
                  <Link
                    href="/my/offers"
                    onClick={() => setMenuOpen(false)}
                    className="block px-3.5 py-2 text-sm text-foreground hover:bg-muted"
                  >
                    My Offers
                  </Link>
                  <Link
                    href="/my/offers/received"
                    onClick={() => setMenuOpen(false)}
                    className="block px-3.5 py-2 text-sm text-foreground hover:bg-muted"
                  >
                    Offers Received
                  </Link>
                  <Link
                    href="/my/transactions"
                    onClick={() => setMenuOpen(false)}
                    className="block px-3.5 py-2 text-sm text-foreground hover:bg-muted"
                  >
                    My Transactions
                  </Link>
                  <Link
                    href="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="block px-3.5 py-2 text-sm text-foreground hover:bg-muted"
                  >
                    Profile
                  </Link>
                  {isAdminRole(user.role) && (
                    <Link
                      href="/admin"
                      onClick={() => setMenuOpen(false)}
                      className="block border-t border-border px-3.5 py-2 text-sm font-medium text-primary hover:bg-muted"
                    >
                      Admin Panel
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 border-t border-border px-3.5 py-2 text-left text-sm text-destructive hover:bg-muted cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Log out
                  </button>
                </div>
              )}
            </div>
            )
          ) : (
            <Link
              href="/login"
              className="whitespace-nowrap shrink-0 rounded-md border border-border bg-card px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted sm:text-sm"
            >
              Log in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}