import type { PropsWithChildren } from "react";

type BadgeProps = PropsWithChildren<{
  tone?: "neutral" | "alert" | "success";
}>;

export function Badge({ tone = "neutral", children }: BadgeProps) {
  const toneClass =
    tone === "alert"
      ? "bg-flare/10 text-flare border-flare/20"
      : tone === "success"
        ? "bg-mint text-sea border-sea/10"
        : "bg-white/70 text-ink border-ink/10";

  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] ${toneClass}`}
    >
      {children}
    </span>
  );
}

