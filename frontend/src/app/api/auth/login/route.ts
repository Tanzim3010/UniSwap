import { NextResponse } from "next/server";
import {
    cookieOptions,
    getApiBaseUrl,
    readJson,
    upstreamMessage,
} from "@/lib/auth-server";

export const ACCESS_COOKIE = "uniswap_access_token";

export async function POST(request: Request) {
    const body = (await request.json().catch(() => null)) as {
        email?: string;
        password?: string;
    } | null;

    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if(!email || !password) {
        return NextResponse.json(
            {message: "Email and password are required."},
            {status: 400},
        );
    }

    try {
        const upstream = await fetch(`${getApiBaseUrl()}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
            cache: "no-store",
        });

        const payload = await readJson(upstream);
        if(!upstream.ok) {
            return NextResponse.json(
                {message: upstreamMessage(payload, "Invalid email or password.")},
                {status: upstream.status},
            );
        }

        const data = payload as { 
            message?: string;
            access_token?: string;
            user?: {id: string; email: string; displayName: string; role: string};
        };
        if(!data?.access_token){
            return NextResponse.json(
                {message: "Login response did not contain an access token."},
                {status: 502},
            );
        }

        const response = NextResponse.json(
            {message: data.message, user: data.user},
            {status: 200},
        );

        response.cookies.set(
            ACCESS_COOKIE,
            data.access_token,
            cookieOptions(60*60*24),
        );

        return response;


    } catch (error) {
        console.error("Error during login:", error);
        return NextResponse.json(
            {message: "An error occurred during login."},
            {status: 502},
        );
    }

}
