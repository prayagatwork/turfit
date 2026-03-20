import Link from "next/link";
import { EventCard as EventCardType, sportLabels } from "@turf/domain";
import { Badge } from "./badge";
import { formatCurrency, formatDateTime } from "../lib/format";

export function EventCard({ event }: { event: EventCardType }) {
  return (
    <article className="group rounded-4xl border border-ink/10 bg-white p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:rotate-[0.15deg] hover:shadow-[0_30px_65px_rgba(8,17,31,0.16)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sea">
            {sportLabels[event.sport]} • {event.city}
          </p>
          <h3 className="mt-3 text-2xl font-semibold text-ink transition group-hover:text-sea">
            {event.title}
          </h3>
          <p className="mt-2 text-sm text-ink/60">{event.venueName}</p>
        </div>
        <Badge tone={event.seatsLeft <= 4 ? "alert" : "success"}>
          {event.seatsLeft} seats left
        </Badge>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-4 text-sm text-ink/70">
        <div>
          <dt className="text-xs uppercase tracking-[0.16em] text-ink/45">Starts</dt>
          <dd className="mt-1 font-medium text-ink">{formatDateTime(event.startsAt)}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-[0.16em] text-ink/45">Price</dt>
          <dd className="mt-1 font-medium text-ink">{formatCurrency(event.pricePerPlayer)}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-[0.16em] text-ink/45">Skill</dt>
          <dd className="mt-1 font-medium capitalize text-ink">{event.skillLevel}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-[0.16em] text-ink/45">Host rating</dt>
          <dd className="mt-1 font-medium text-ink">
            {event.host.rating} • {event.host.verificationLabel}
          </dd>
        </div>
      </dl>

      <div className="mt-6 flex items-center justify-between border-t border-ink/10 pt-4">
        <p className="text-sm text-ink/55">
          {event.playerLimit - event.seatsLeft}/{event.playerLimit} players confirmed
        </p>
        <Link
          href={`/events/${event.slug}`}
          className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-clay transition hover:bg-sea"
        >
          View event
        </Link>
      </div>
    </article>
  );
}
