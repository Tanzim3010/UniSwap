import { NextResponse } from 'next/server';
import { getApiBaseUrl, readJson, upstreamMessage } from '@/lib/auth-server';

export async function POST(request: Request) {
    const body = (await request.json().catch(() => null)) as {
        token?: string;
    } | null;
    const token = typeof body?.token === "string" ? body.token.trim() : "";

    if(token.length < 32) {
        return NextResponse.json(
            {message: "Verification token must be at least 32 characters long."},
            {status: 400},
        );
    }

    try{
        const upstream = await fetch(`${getApiBaseUrl()}/auth/verify-email`, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({token}),
            cache: "no-store",
        });
        const payload = await readJson(upstream);
        if(!upstream.ok) {
            return NextResponse.json(
                {message: upstreamMessage(payload, "Invalid or expired token.")},
                {status: upstream.status},
            );
        }
        return NextResponse.json(payload, {status: upstream.status});
    }
    catch {
        return NextResponse.json(
            {message: "An error occurred while verifying the email."},
            {status: 502},
        );
    }
}