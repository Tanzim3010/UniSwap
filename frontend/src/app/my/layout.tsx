import { redirect } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { getMarketplaceUser } from "@/lib/marketplace-server";

export const instant = false;

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await getMarketplaceUser();
  if (!user) redirect("/login");

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar user={user} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 md:px-6 md:py-10">
        {children}
      </main>
      <Footer label="UniSwap — Student-to-student marketplace for AIUB" />
    </div>
  );
}
