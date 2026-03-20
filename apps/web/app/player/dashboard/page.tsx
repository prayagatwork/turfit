import Link from "next/link";
import { Badge } from "../../../components/badge";
import { requireSession } from "../../../lib/auth";
import { formatCurrency, formatDateTime } from "../../../lib/format";
import { serverApiFetch } from "../../../lib/server-api";
import type { PlayerDashboardData } from "@turf/domain";

export default async function PlayerDashboardPage() {
  await requireSession("/player/dashboard");

  const response = await serverApiFetch("/player/dashboard");
  const dashboard = (await response.json()) as PlayerDashboardData;

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sea">
            Player dashboard
          </p>
          <h1 className="mt-3 font-[var(--font-heading)] text-4xl font-bold text-ink">
            Track your slots, payment deadlines, and every game tied to your account
          </h1>
        </div>
        <Badge tone="success">Reliability score {dashboard.reliabilityScore}</Badge>
      </div>

      <section className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-[2.5rem] border border-ink/10 bg-white p-8 shadow-card">
          <h2 className="text-2xl font-semibold text-ink">Your active game slots</h2>
          <div className="mt-6 grid gap-5">
            {dashboard.registrations.length > 0 ? (
              dashboard.registrations.map((registration) => (
                <article
                  key={registration.registrationId}
                  className="rounded-4xl border border-ink/10 bg-clay p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sea">
                        {registration.sport} • {registration.city}
                      </p>
                      <h3 className="mt-2 text-2xl font-semibold text-ink">
                        {registration.eventTitle}
                      </h3>
                      <p className="mt-2 text-sm text-ink/60">{registration.venueName}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Badge tone={registration.paymentStatus === "paid" ? "success" : "alert"}>
                        {registration.paymentStatus?.replaceAll("_", " ") ?? "no payment"}
                      </Badge>
                      <Badge>{registration.registrationStatus.replaceAll("_", " ")}</Badge>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-3">
                    <div className="rounded-3xl bg-white p-4">
                      <p className="text-xs uppercase tracking-[0.16em] text-ink/45">Starts</p>
                      <p className="mt-2 text-sm font-semibold text-ink">
                        {formatDateTime(registration.startsAt)}
                      </p>
                    </div>
                    <div className="rounded-3xl bg-white p-4">
                      <p className="text-xs uppercase tracking-[0.16em] text-ink/45">Amount</p>
                      <p className="mt-2 text-sm font-semibold text-ink">
                        {formatCurrency(registration.amount)}
                      </p>
                    </div>
                    <div className="rounded-3xl bg-white p-4">
                      <p className="text-xs uppercase tracking-[0.16em] text-ink/45">Deadline</p>
                      <p className="mt-2 text-sm font-semibold text-ink">
                        {registration.paymentDeadlineAt
                          ? formatDateTime(registration.paymentDeadlineAt)
                          : "No pending deadline"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-ink/60">
                      Joined {formatDateTime(registration.joinedAt)}
                    </p>
                    <Link
                      href={`/events/${registration.eventSlug}`}
                      className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-clay"
                    >
                      Open event
                    </Link>
                  </div>
                </article>
              ))
            ) : (
              <div className="rounded-4xl bg-clay p-6">
                <p className="text-lg font-semibold text-ink">No joined games yet.</p>
                <p className="mt-2 text-sm text-ink/60">
                  Once you lock a spot, the event, payment state, and attendance trail show up here.
                </p>
                <Link href="/browse" className="mt-4 inline-block text-sm font-semibold text-sea">
                  Browse live games
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="mesh-panel rounded-[2rem] border border-white/70 p-6 shadow-card">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sea">Player mode</p>
            <p className="mt-3 text-4xl font-bold text-ink">{dashboard.upcomingGames}</p>
            <p className="mt-2 text-sm text-ink/60">
              Upcoming games attached to this account.
            </p>
          </div>

          <div className="rounded-[2rem] border border-ink/10 bg-ink p-6 text-clay shadow-card">
            <p className="text-xs uppercase tracking-[0.2em] text-clay/60">Attendance rate</p>
            <p className="mt-3 text-4xl font-bold">{dashboard.attendanceRate}%</p>
            <p className="mt-2 text-sm text-clay/72">
              Check-ins and no-shows are now tracked against the same account you use to join.
            </p>
          </div>

          <div className="rounded-[2rem] border border-ink/10 bg-white p-6 shadow-card">
            <p className="text-xs uppercase tracking-[0.2em] text-sea">Pending payments</p>
            <p className="mt-3 text-4xl font-bold text-ink">{dashboard.pendingPayments}</p>
            <p className="mt-2 text-sm text-ink/60">
              Registrations waiting on proof upload or host approval.
            </p>
          </div>

          <div className="rounded-[2rem] border border-ink/10 bg-white p-6 shadow-card">
            <p className="text-xs uppercase tracking-[0.2em] text-sea">Waitlist</p>
            <div className="mt-4 space-y-3">
              {dashboard.waitlist.length > 0 ? (
                dashboard.waitlist.map((entry) => (
                  <div key={entry.waitlistEntryId} className="rounded-3xl bg-clay p-4">
                    <p className="font-semibold text-ink">{entry.eventTitle}</p>
                    <p className="mt-1 text-sm text-ink/60">
                      #{entry.position} • {entry.venueName}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-ink/60">No active waitlist positions.</p>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
