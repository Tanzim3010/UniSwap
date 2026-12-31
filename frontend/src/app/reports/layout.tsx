import { ProtectedLayout } from "@/components/account/protected-layout";

export const instant = false;

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ProtectedLayout>{children}</ProtectedLayout>;
}
