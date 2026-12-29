import { NextResponse } from "next/server";
import { getApiBaseUrl, readJson, upstreamMessage } from "@/lib/auth-server";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    email?: string;
  } | null;
  const email =
    typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";

  if (!email) {
    return NextResponse.json(
      { message: "Please enter your AIUB student email." },
      { status: 400 },
    );
  }

  try {
    const upstream = await fetch(`${getApiBaseUrl()}/auth/resend-verification`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
      cache: "no-store",
    });

    const payload = await readJson(upstream);
    if (!upstream.ok) {
      return NextResponse.json(
        { message: upstreamMessage(payload, "Could not resend token.") },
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