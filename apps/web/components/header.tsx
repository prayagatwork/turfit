import Link from "next/link";
import { getSessionUser } from "../lib/auth";

export async function Header() {
  const sessionUser = await getSessionUser();

  return (
    <header className="sticky top-0 z-40 border-b border-white/40 bg-clay/80 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-ink text-sm font-bold text-clay">
            TF
          </span>
          <span className="text-sm font-semibold uppercase tracking-[0.24em] text-ink/75">
            Turf
          </span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-ink/70 md:flex">
          <Link href="/browse">Browse</Link>
          {sessionUser ? (
            <>
              <Link href="/host/events/new">Host a game</Link>
              <Link href="/host/dashboard">Host dashboard</Link>
            </>
          ) : (
            <Link href="/signup">Create account</Link>
          )}
          <Link href="/player/dashboard">Player dashboard</Link>
          {sessionUser ? (
            <form action="/api/session/logout" method="post" className="flex items-center gap-3">
              <span className="text-ink/55">{sessionUser.fullName}</span>
              <button type="submit" className="rounded-full border border-ink/10 px-4 py-2">
                Logout
              </button>
            </form>
          ) : (
            <Link href="/login">Login</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
