import { Suspense } from "react";
import { redirect } from "next/navigation";
import {
    AdminHeader,
    AdminNavigation,
} from "@/components/admin/admin-navigation";
import { getMarketplaceUser } from "@/lib/marketplace-server";
import { isAdminRole } from "@/types/api";

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <Suspense fallback={<div className="min-h-screen bg-background p-6 text-sm text-muted-foreground">Loading admin area...</div>}>
            <ProtectedAdminLayout>{children}</ProtectedAdminLayout>
        </Suspense>
    );
}

async function ProtectedAdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const user = await getMarketplaceUser();
    if (!user) redirect("/login");
    if (!isAdminRole(user.role)) redirect("/");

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