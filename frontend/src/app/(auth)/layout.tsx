import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Footer } from "@/components/footer";

export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
          <Link
            href="/"
            className="flex items-baseline gap-1.5 whitespace-nowrap shrink-0"
          >
            <span className="font-serif text-xl font-bold tracking-tight text-foreground">
              UniSwap
            </span>
            <span className="text-[10px] font-semibold tracking-wider text-accent-foreground">
              AIUB
            </span>
          </Link>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle />
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-border bg-card px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted sm:text-sm"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to marketplace
            </Link>
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        {children}
      </main>

      <Footer />
    </div>
  );
}