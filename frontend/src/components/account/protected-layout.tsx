import { getMarketplaceUser } from "@/lib/marketplace-server";
import { ProtectedRedirect } from "@/components/account/protected-redirect";
import { AdminHeader } from "@/components/admin/admin-navigation";
import { Navbar } from "@/components/navbar";
import { isAdminRole } from "@/types/api";

export async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getMarketplaceUser();
  if (!user) return <ProtectedRedirect to="/login" />;

  return (
    <>
      {isAdminRole(user.role) ? (
        <AdminHeader user={user} showLogout={false} showProfile={false} />
      ) : (
        <Navbar user={user} />
      )}
      {children}
    </>
  );
}
