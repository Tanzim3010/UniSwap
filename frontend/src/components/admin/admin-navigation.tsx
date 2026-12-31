"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BarChart3,
  Flag,
  LogOut,
  PackageSearch,
  ShieldCheck,
  Tags,
  Users,
  UserRound,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
import { useToast } from "@/components/toast-provider";
import { apiClient, getApiErrorMessage } from "@/lib/api-client";
import type { User } from "@/types/api";

const links = [
  { href: "/admin/statistics", label: "Overview", icon: BarChart3 },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/listings", label: "Listings", icon: PackageSearch },
  { href: "/admin/reports", label: "Reports", icon: Flag },
];

export function AdminRedirect({ to }: { to: string }) {
  const router = useRouter();

  useEffect(() => {
    router.replace(to);
  }, [router, to]);

  return (
    <p role="status" className="p-6 text-sm text-muted-foreground">
      Redirecting...
    </p>
  );
}

export function AdminHeader({
  user,
  showLogout = true,
  showProfile = true,
}: {
  user: Pick<User, "displayName">;
  showLogout?: boolean;
  showProfile?: boolean;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [loggingOut, setLoggingOut] = useState(false);

  async function logout() {
    setLoggingOut(true);
    try {
      await apiClient.post("/auth/logout");
      showToast("Logged out successfully.");
      router.push("/");
      router.refresh();
    } catch (error) {
      showToast(getApiErrorMessage(error, "Could not log out."), "error");
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
      <div className="flex min-h-16 flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6">
        <Link
          href="/admin/statistics"
          className="flex items-center gap-2 font-serif text-lg font-bold tracking-tight text-foreground"
        >
          <ShieldCheck aria-hidden="true" className="size-5 text-primary" />
          UniSwap
          <span className="font-sans text-xs font-medium text-muted-foreground">
            Admin
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <span className="hidden max-w-36 truncate text-sm text-muted-foreground sm:inline">
            {user.displayName}
          </span>
          {showProfile && (
            <Link
              href="/profile"
              aria-label="Profile"
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              <UserRound aria-hidden="true" />
              <span className="hidden sm:inline">Profile</span>
            </Link>
          )}
          {showLogout && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={loggingOut}
              onClick={() => void logout()}
            >
              <LogOut aria-hidden="true" />
              <span className="hidden sm:inline">
                {loggingOut ? "Logging out..." : "Log out"}
              </span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}

export function AdminNavigation() {
  const pathname = usePathname();
  const categoryRouteActive = pathname.startsWith("/admin/categories");

  return (
    <aside className="border-b border-border bg-card md:min-h-[calc(100vh-4rem)] md:w-64 md:shrink-0 md:border-b-0 md:border-r">
      <nav aria-label="Admin navigation" className="flex gap-1 overflow-x-auto p-3 md:flex-col">
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex shrink-0 items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Icon aria-hidden="true" className="size-4" />
              {label}
            </Link>
          );
        })}
        <div className="min-w-max">
          <Link
            href="/admin/categories"
            aria-current={categoryRouteActive ? "page" : undefined}
            className={`flex w-full items-center justify-start gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
              categoryRouteActive
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Tags aria-hidden="true" className="size-4" />
            Categories
          </Link>
        </div>
      </nav>
    </aside>
  );
}
