import { NextResponse } from "next/server";
import { getApiBaseUrl, readJson, upstreamMessage } from "@/lib/auth-server";
import { registerSchema } from "@/lib/register-schema";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message ?? "Invalid registration input." },
      { status: 400 },
    );
  }

  try {
    const upstream = await fetch(`${getApiBaseUrl()}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        displayName: parsed.data.displayName,
        email: parsed.data.email,
        password: parsed.data.password,
      }),
      cache: "no-store",
    });

    const payload = await readJson(upstream);
    if (!upstream.ok) {
      return NextResponse.json(
        { message: upstreamMessage(payload, "Could not create account.") },
        { status: upstream.status },
      );
    }

    return NextResponse.json(payload, { status: upstream.status });
  } catch {
    return NextResponse.json(
      { message: "Unable to reach the UniSwap API server." },
      { status: 502 },
    );
  }
}