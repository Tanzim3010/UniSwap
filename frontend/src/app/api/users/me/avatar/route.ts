import { NextRequest, NextResponse } from "next/server";
import {
  ACCESS_COOKIE,
  getMarketplaceApiBaseUrl,
} from "@/lib/marketplace-server";

export async function POST(request: NextRequest) {
  const token = request.cookies.get(ACCESS_COOKIE)?.value;
  if (!token) {
    return NextResponse.json(
      { message: "Please log in to upload a profile photo." },
      { status: 401 }
    );
  }

  const origin = request.headers.get("origin");
  if (origin) {
    try {
      const originUrl = new URL(origin);
      const sameHost = originUrl.host === request.headers.get("host");
      if (!sameHost && origin !== request.nextUrl.origin) {
        return NextResponse.json(
          { message: "Invalid request origin." },
          { status: 403 }
        );
      }
    } catch {
      return NextResponse.json(
        { message: "Invalid request origin." },
        { status: 403 }
      );
    }
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { message: "Please select an image file." },
        { status: 400 }
      );
    }

    const upstream = new FormData();
    upstream.append("file", file, file.name);

    const res = await fetch(`${getMarketplaceApiBaseUrl()}/users/me/avatar`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: upstream,
      cache: "no-store",
      signal: AbortSignal.timeout(30000),
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
      return NextResponse.json(
        { message: data?.message ?? "Could not upload profile photo." },
        { status: res.status }
      );
    }

    return NextResponse.json(data, { status: 201 });
  } catch {
    return NextResponse.json(
      { message: "Unable to upload profile photo right now." },
      { status: 502 }
    );
  }
}