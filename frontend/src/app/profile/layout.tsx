import { Suspense } from "react";
import { connection } from "next/server";
import { ProtectedLayout } from "@/components/account/protected-layout";

export const instant = false;

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();

  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-muted-foreground">
          Loading profile...
        </div>
      }
    >
      <ProtectedLayout>{children}</ProtectedLayout>
    </Suspense>
  );
}
