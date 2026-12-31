"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function ProtectedRedirect({ to }: { to: string }) {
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
