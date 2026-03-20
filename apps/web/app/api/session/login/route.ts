import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, signSession } from "../../../../lib/auth";

function getApiBaseUrl() {
  return (
    process.env.API_URL ??
    process.env.NEXT_PUBLIC_API_URL ??
    "http://127.0.0.1:4000/v1"
  );
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as {
    email: string;
    password: string;
  };

  const response = await fetch(`${getApiBaseUrl()}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body),
    cache: "no-store"
  });

  const text = await response.text();

  if (!response.ok) {
    return new NextResponse(text || "Login failed", {
      status: response.status
    });
  }

  const user = JSON.parse(text) as {
    userId: string;
    role: string;
    email: string;
    fullName: string;
    mobile?: string | null;
  };

  const defaultNext = "/host/dashboard";
  const next = request.nextUrl.searchParams.get("next") ?? defaultNext;
  const nextUrl = new URL(next.startsWith("/") ? next : "/", request.url);
  const nextResponse = NextResponse.json({
    ok: true,
    next: nextUrl.pathname
  });

  nextResponse.cookies.set(SESSION_COOKIE, signSession(user), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/"
  });

  return nextResponse;
}
