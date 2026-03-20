import { requireSession } from "../../../lib/auth";
import { Badge } from "../../../components/badge";
import { HostEventRosterCard } from "../../../components/host-event-roster";
import { serverApiFetch } from "../../../lib/server-api";
import type { HostDashboardMetrics, HostEventRoster } from "@turf/domain";

export default async function HostDashboardPage() {
  await requireSession("/host/dashboard");
  const [metricsResponse, hostEventsResponse] = await Promise.all([
    serverApiFetch("/host/dashboard"),
    serverApiFetch("/host/events")
  ]);
  const [metrics, hostEvents] = await Promise.all([
    metricsResponse.json() as Promise<HostDashboardMetrics>,
    hostEventsResponse.json() as Promise<HostEventRoster[]>
  ]);

  return (
    <main className="mx-auto max-w-7xl px-6 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sea">
            Host dashboard
          </p>
          <h1 className="mt-3 font-[var(--font-heading)] text-4xl font-bold text-ink">
            Run roster, payment, and reminder operations from one queue
          </h1>
        </div>
        <Badge tone="alert">{metrics.overdueRegistrations} unpaid players need review</Badge>
      </div>

      <section className="mt-8 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-1">
          {[
            ["Active events", `${metrics.activeEvents}`],
            ["Payment verified", `${metrics.paymentVerifiedRate}%`],
            ["Waitlist conversion", `${metrics.waitlistConversionRate}%`]
          ].map(([label, value]) => (
            <div key={label} className="rounded-4xl border border-ink/10 bg-white p-6 shadow-card">
              <p className="text-sm text-ink/55">{label}</p>
              <p className="mt-2 text-4xl font-bold text-ink">{value}</p>
            </div>
          ))}
        </div>

        <div className="rounded-[2.5rem] border border-ink/10 bg-white p-8 shadow-card">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-2xl font-semibold text-ink">Live event inventory</h2>
            <Badge tone="alert">Action required</Badge>
          </div>
          <div className="mt-6 space-y-4">
            {hostEvents.length > 0 ? (
              hostEvents.slice(0, 3).map((event) => (
                <div key={event.id} className="rounded-3xl border border-ink/10 bg-clay p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sea">
                        {event.sport} • {event.city}
                      </p>
                      <p className="mt-2 text-xl font-semibold text-ink">{event.title}</p>
                    </div>
                    <Badge tone="success">{event.confirmedCount}/{event.playerLimit} locked</Badge>
                  </div>
                  <p className="mt-3 text-sm text-ink/60">{event.venueName}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Badge>{event.status.replaceAll("_", " ")}</Badge>
                    <Badge>{event.paymentMode.replaceAll("_", " ")}</Badge>
                    <Badge>{event.waitlistCount} waitlist</Badge>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-3xl border border-dashed border-ink/15 px-6 py-10 text-center">
                <p className="text-lg font-semibold text-ink">No live events yet.</p>
                <p className="mt-2 text-sm text-ink/55">
                  Create your first game and it will appear here with live roster and payment data.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sea">
              Player ops board
            </p>
            <h2 className="mt-3 font-[var(--font-heading)] text-4xl font-bold text-ink">
              See every player who locked a spot, what they paid, and who is waiting
            </h2>
          </div>
          <Badge tone="success">{hostEvents.length} event rosters live</Badge>
        </div>

        <div className="mt-8 space-y-6">
          {hostEvents.length > 0 ? (
            hostEvents.map((event) => <HostEventRosterCard key={event.id} event={event} />)
          ) : (
            <div className="rounded-[2rem] border border-dashed border-ink/15 bg-white px-8 py-12 text-center shadow-card">
              <p className="text-lg font-semibold text-ink">No games yet.</p>
              <p className="mt-2 text-sm text-ink/55">
                Create your first event and every player who locks a spot will appear here automatically.
              </p>
              <a
                href="/host/events/new"
                className="mt-5 inline-block rounded-full bg-ink px-5 py-3 text-sm font-semibold text-clay"
              >
                Create your first game
              </a>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
