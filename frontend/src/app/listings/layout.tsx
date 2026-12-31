import { Suspense } from "react";
import { MarketplaceLayout } from "@/components/marketplace/marketplace-layout";

export const instant = false;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="mx-auto w-full max-w-7xl p-8 text-sm text-muted-foreground">Loading marketplace...</div>}>
      <MarketplaceLayout>{children}</MarketplaceLayout>
    </Suspense>
  );
}
