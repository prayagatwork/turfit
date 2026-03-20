import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "../../../components/badge";
import { JoinPanel } from "../../../components/create-event-form";
import { ShareActions } from "../../../components/share-actions";
import { getSessionUser } from "../../../lib/auth";
import { formatCurrency, formatDateTime } from "../../../lib/format";
import { getEventBySlug } from "../../../lib/api";

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);

  if (!event) {
    return {
      title: "Event not found | Turf"
    };
  }

  return {
    title: `${event.title} | Turf`,
    description: `${event.venueName} • ${event.city} • ${event.description}`,
    openGraph: {
      title: `${event.title} | Turf`,
      description: `${event.venueName} • ${event.city}`,
      url: `/events/${event.slug}`,
      type: "website"
    },
    twitter: {
      card: "summary_large_image",
      title: `${event.title} | Turf`,
      description: `${event.venueName} • ${event.city}`
    }
  };
}

export default async function EventDetailPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [event, sessionUser] = await Promise.all([getEventBySlug(slug), getSessionUser()]);

  if (!event) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-20">
        <h1 className="text-3xl font-bold text-ink">Event not found</h1>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-12">
      <section className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-[2.5rem] border border-ink/10 bg-white p-8 shadow-card">
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone="alert">{event.seatsLeft} seats left</Badge>
            <Badge>{event.city}</Badge>
            <Badge>{event.skillLevel}</Badge>
          </div>
          <h1 className="mt-6 font-[var(--font-heading)] text-5xl font-bold text-ink">
            {event.title}
          </h1>
          <p className="mt-4 max-w-3xl text-lg text-ink/68">{event.description}</p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              ["Kickoff", formatDateTime(event.startsAt)],
              ["Venue", event.venueName],
              ["Address", event.fullAddress],
              ["Price", formatCurrency(event.pricePerPlayer)],
              ["Turf total", formatCurrency(event.turfPriceTotal)],
              ["Payment", event.paymentInstructions.mode.replaceAll("_", " ")]
            ].map(([label, value]) => (
              <div key={label} className="rounded-3xl border border-ink/10 bg-clay p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-ink/45">{label}</p>
                <p className="mt-2 text-base font-semibold text-ink">{value}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div>
              <h2 className="text-lg font-semibold text-ink">Rules</h2>
              <ul className="mt-3 space-y-3 text-sm text-ink/70">
                {event.rules.map((rule) => (
                  <li key={rule} className="rounded-2xl border border-ink/10 p-3">
                    {rule}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-ink">Amenities</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {event.amenities.map((item) => (
                  <Badge key={item} tone="success">
                    {item}
                  </Badge>
                ))}
              </div>
              <div className="mt-6 rounded-3xl bg-ink p-5 text-clay">
                <p className="text-xs uppercase tracking-[0.18em] text-clay/60">Host note</p>
                <p className="mt-3 text-sm text-clay/82">{event.hostMessage}</p>
              </div>
            </div>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="rounded-[2rem] border border-ink/10 bg-ink p-6 text-clay shadow-card">
            <p className="text-xs uppercase tracking-[0.18em] text-clay/60">Join flow</p>
            <p className="mt-3 text-3xl font-bold">{formatCurrency(event.pricePerPlayer)}</p>
            <p className="mt-2 text-sm text-clay/70">
              {event.paymentInstructions.mode === "prepaid"
                ? `Payment due within ${event.paymentInstructions.paymentDeadlineHours} hours of joining or the registration enters host review.`
                : "Cash is collected at the venue before kickoff and the host marks you paid from the roster."}
            </p>
            <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm font-semibold">{event.paymentInstructions.qrLabel}</p>
              <p className="mt-2 text-sm text-clay/72">
                {event.paymentInstructions.mode === "prepaid"
                  ? `UPI ID: ${event.paymentInstructions.upiId}`
                  : event.paymentInstructions.upiId}
              </p>
            </div>
            <div className="mt-6">
              <JoinPanel
                eventId={event.id}
                pricePerPlayer={event.pricePerPlayer}
                paymentMode={event.paymentInstructions.mode}
                upiId={event.paymentInstructions.upiId}
                initialIdentity={
                  sessionUser
                    ? {
                        fullName: sessionUser.fullName,
                        email: sessionUser.email,
                        mobile: sessionUser.mobile ?? undefined
                      }
                    : undefined
                }
                loginHref={`/login?next=${encodeURIComponent(`/events/${event.slug}`)}`}
              />
            </div>
            <div className="mt-3">
              <ShareActions slug={event.slug} title={event.title} />
            </div>
          </div>

          <div className="mesh-panel rounded-[2rem] border border-white/70 p-6 shadow-card">
            <p className="text-xs uppercase tracking-[0.18em] text-sea">Host trust</p>
            <h2 className="mt-3 text-2xl font-semibold text-ink">{event.host.name}</h2>
            <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-3xl bg-white p-4">
                <p className="text-ink/50">Rating</p>
                <p className="mt-1 text-xl font-semibold text-ink">{event.host.rating}</p>
              </div>
              <div className="rounded-3xl bg-white p-4">
                <p className="text-ink/50">Games hosted</p>
                <p className="mt-1 text-xl font-semibold text-ink">{event.host.gamesHosted}</p>
              </div>
              <div className="rounded-3xl bg-white p-4">
                <p className="text-ink/50">Completion</p>
                <p className="mt-1 text-xl font-semibold text-ink">
                  {event.host.completionRate}%
                </p>
              </div>
              <div className="rounded-3xl bg-white p-4">
                <p className="text-ink/50">Reporting</p>
                <p className="mt-1 text-xl font-semibold text-ink">{event.reportingTime}</p>
              </div>
            </div>
            <Link href="/player/dashboard" className="mt-5 inline-block text-sm font-semibold text-sea">
              See your player-side ops view
            </Link>
          </div>
        </aside>
      </section>
    </main>
  );
}
