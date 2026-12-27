import Link from "next/link";
import { Home, Search, LayoutGrid, UserRound } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { getMarketplaceUser } from "@/lib/marketplace-server";

export async function MarketplaceLayout({ children }: { children: React.ReactNode }) {
  const user = await getMarketplaceUser();

  return (
    <div className="flex min-h-screen flex-col pb-16 md:pb-0">
      <Navbar user={user} />
      <div className="flex flex-1 flex-col">{children}</div>
      <Footer />

      <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t bg-card px-2 py-2 text-xs text-muted-foreground md:hidden">
        <Link href="/" className="flex flex-col items-center gap-1"><Home className="size-5" />Home</Link>
        <Link href="/listings" className="flex flex-col items-center gap-1"><Search className="size-5" />Browse</Link>
        <Link href="/categories" className="flex flex-col items-center gap-1"><LayoutGrid className="size-5" />Categories</Link>
        <Link href={user ? "/profile" : "/login"} className="flex flex-col items-center gap-1"><UserRound className="size-5" />{user ? "Profile" : "Log in"}</Link>
      </nav>
    </div>
  );
}
