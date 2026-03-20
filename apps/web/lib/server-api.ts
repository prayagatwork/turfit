import { cookies } from "next/headers";
import { SESSION_COOKIE } from "./auth";

function getApiBaseUrl() {
  return (
    process.env.API_URL ??
    process.env.NEXT_PUBLIC_API_URL ??
    "http://127.0.0.1:4000/v1"
  );
}

export async function serverApiFetch(path: string, init?: RequestInit) {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(SESSION_COOKIE)?.value;

  return fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(sessionToken ? { "x-turf-session": sessionToken } : {}),
      ...(init?.headers ?? {})
    },
    cache: "no-store"
  });
}
