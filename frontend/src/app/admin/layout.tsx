import { connection } from "next/server";
import {
    AdminRedirect,
    AdminHeader,
    AdminNavigation,
} from "@/components/admin/admin-navigation";
import { getMarketplaceUser } from "@/lib/marketplace-server";
import { isAdminRole } from "@/types/api";

export const instant = false;

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    await connection();
    const user = await getMarketplaceUser();
    if (!user) return <AdminRedirect to="/login" />;
    if (!isAdminRole(user.role)) return <AdminRedirect to="/" />;

    return (
        <div className="min-h-screen bg-background">
            <AdminHeader user={user} />
            <main className="md:flex">
                <AdminNavigation />
                <div className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</div>
            </main>
        </div>
    );
}