import { getMarketplaceUser } from "@/lib/marketplace-server";
import { ProtectedRedirect } from "@/components/account/protected-redirect";

export async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getMarketplaceUser();
  if (!user) return <ProtectedRedirect to="/login" />;

  return <>{children}</>;
}
