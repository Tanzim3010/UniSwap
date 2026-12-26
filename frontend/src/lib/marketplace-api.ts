import { errorMessage } from "@/types/marketplace";

export class MarketplaceError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

export async function marketplaceApi<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`/api/marketplace${path}`, {
    ...options,
    cache: "no-store",
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
    },
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new MarketplaceError(errorMessage(payload, `Request failed (${response.status}).`), response.status);
  }
  return payload as T;
}
