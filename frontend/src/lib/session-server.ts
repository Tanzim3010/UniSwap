import { cookies } from "next/headers";
import { getApiBaseUrl } from "@/lib/auth-server";
import type { User } from "@/types/api";

export async function getCurrentUser(): Promise<User | null> {
  const store = await cookies();
  const token = store.get("uniswap_access_token")?.value;
  if (!token) return null;

  try {
    const res = await fetch(`${getApiBaseUrl()}/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as User;
  } catch {
    return null;
  }
}