export function TickerStrip() {
  const items = [
    "drop the ‘who’s in?’ chaos",
    "strict FCFS slots",
    "shareable game pages",
    "QR payments + reminder ops",
    "waitlist moves on autopilot",
    "host trust that actually converts"
  ];

  return (
    <div className="overflow-hidden border-y border-ink/10 bg-white/70 py-3">
      <div className="ticker-track flex min-w-max gap-4 px-4">
        {[...items, ...items].map((item, index) => (
          <span
            key={`${item}-${index}`}
            className="rounded-full border border-ink/10 bg-clay px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-ink/70"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

