import Link from "next/link";
import { Badge } from "../components/badge";
import { EventCard } from "../components/event-card";
import { TickerStrip } from "../components/ticker-strip";
import { getEvents, getHostDashboardMetrics } from "../lib/api";

export default async function HomePage() {
  const [events, metrics] = await Promise.all([getEvents(), getHostDashboardMetrics()]);
  const featuredEvents = events.slice(0, 2);

  return (
    <main>
      <TickerStrip />
      <section className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-[1.2fr_0.8fr] md:py-20">
        <div className="rounded-[2.5rem] border border-ink/10 bg-ink px-8 py-10 text-clay shadow-card md:px-12 md:py-14">
          <Badge tone="alert">Built for city crews, not sleepy listing sites</Badge>
          <h1 className="mt-6 max-w-3xl font-[var(--font-heading)] text-5xl font-bold leading-none md:text-7xl">
            Host games with actual energy, clean ops, and zero WhatsApp mess.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-clay/78">
            Turf replaces WhatsApp chaos with shareable game pages, verified host
            controls, QR payment collection, waitlist automation, and reminder ops.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/browse"
              className="rounded-full bg-flare px-6 py-3 text-sm font-semibold text-white transition hover:bg-flare/90"
            >
              Browse live games
            </Link>
            <Link
              href="/host/events/new"
              className="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-clay transition hover:bg-white/10"
            >
              Host your next game
            </Link>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              [`${metrics.paymentVerifiedRate}%`, "payments verified"],
              [`${metrics.overdueRegistrations}`, "pending reviews"],
              [`${metrics.activeEvents}`, "active live events"]
            ].map(([value, label]) => (
              <div key={label} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                <p className="text-3xl font-bold">{value}</p>
                <p className="mt-2 text-sm text-clay/70">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mesh-panel rounded-[2.5rem] border border-white/70 p-6 shadow-card">
          <div className="rounded-4xl bg-white p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sea">
              Launch pulse
            </p>
            <div className="mt-6 space-y-5">
              {[
                ["Open events", `${metrics.activeEvents} in rotation`, "Fresh supply creates retention loops"],
                ["Payment confidence", `${metrics.paymentVerifiedRate}% verified`, "Trust directly impacts conversion"],
                ["Waitlist lift", `${metrics.waitlistConversionRate}%`, "Good ops turns misses into fills"],
                ["Host queue", `${metrics.overdueRegistrations} unpaid reviews`, "12-hour actions stay visible"]
              ].map(([title, value, note]) => (
                <div key={title} className="rounded-3xl border border-ink/10 p-4">
                  <p className="text-sm text-ink/55">{title}</p>
                  <p className="mt-2 text-2xl font-semibold text-ink">{value}</p>
                  <p className="mt-1 text-sm text-ink/50">{note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sea">
              Featured events
            </p>
            <h2 className="mt-3 font-[var(--font-heading)] text-4xl font-bold text-ink">
              Launch-ready event pages that convert from a shared link
            </h2>
          </div>
          <Link href="/browse" className="text-sm font-semibold text-sea">
            See all games
          </Link>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {featuredEvents.length > 0 ? (
            featuredEvents.map((event) => <EventCard key={event.id} event={event} />)
          ) : (
            <div className="rounded-[2rem] border border-dashed border-ink/15 bg-white px-8 py-12 text-center shadow-card lg:col-span-2">
              <p className="text-lg font-semibold text-ink">No live games yet.</p>
              <p className="mt-2 text-sm text-ink/55">
                Start with the host flow and your event will show up here automatically.
              </p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
