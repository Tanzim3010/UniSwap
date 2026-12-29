import { NextResponse } from "next/server";
import { cookieOptions } from "@/lib/auth-server";

export async function POST() {
  const response = NextResponse.json({ message: "Logged out." }, { status: 200 });
  response.cookies.set("uniswap_access_token", "", cookieOptions(0));
  return response;
}