"use client";

import Link from "next/link";
import { useState, useTransition } from "react";

type AuthFormProps = {
  mode: "login" | "signup";
  nextPath?: string;
};

export function AuthForm({ mode, nextPath }: AuthFormProps) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const endpoint =
    mode === "signup"
      ? "/api/session/register"
      : `/api/session/login${nextPath ? `?next=${encodeURIComponent(nextPath)}` : ""}`;

  return (
    <div className="rounded-[2.5rem] border border-ink/10 bg-white p-8 shadow-card">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sea">
        {mode === "signup" ? "Create your account" : "Account login"}
      </p>
      <h1 className="mt-3 font-[var(--font-heading)] text-4xl font-bold text-ink">
        {mode === "signup"
          ? "Use one account to join games and host them"
          : "Sign in once, then play or run the game"}
      </h1>

      <div className="mt-8 space-y-4">
        {mode === "signup" ? (
          <>
            <input
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Full name"
              className="w-full rounded-2xl border border-ink/10 bg-clay px-4 py-3 text-sm outline-none"
            />
            <input
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="Phone"
              className="w-full rounded-2xl border border-ink/10 bg-clay px-4 py-3 text-sm outline-none"
            />
          </>
        ) : null}
        <input
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Email"
          type="email"
          className="w-full rounded-2xl border border-ink/10 bg-clay px-4 py-3 text-sm outline-none"
        />
        <input
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Password"
          type="password"
          className="w-full rounded-2xl border border-ink/10 bg-clay px-4 py-3 text-sm outline-none"
        />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="button"
          disabled={
            isPending ||
            !email ||
            !password ||
            (mode === "signup" && !fullName)
          }
          onClick={() =>
            startTransition(async () => {
              setMessage(null);

              const response = await fetch(endpoint, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json"
                },
                body: JSON.stringify(
                  mode === "signup"
                    ? {
                        fullName,
                        phone,
                        email,
                        password
                      }
                    : {
                        email,
                        password
                      }
                )
              });

              if (!response.ok) {
                setMessage(await response.text());
                return;
              }

              const data = (await response.json()) as {
                next?: string;
              };

              window.location.href = data.next ?? "/host/dashboard";
            })
          }
          className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-clay disabled:opacity-50"
        >
          {isPending
            ? "Working..."
            : mode === "signup"
              ? "Create account"
              : "Login"}
        </button>

        <Link
          href={mode === "signup" ? "/login" : "/signup"}
          className="text-sm font-semibold text-sea"
        >
          {mode === "signup"
            ? "Already have an account?"
            : "Need an account?"}
        </Link>
      </div>

      {message ? <p className="mt-4 text-sm text-flare">{message}</p> : null}
    </div>
  );
}
