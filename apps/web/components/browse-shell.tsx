"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { EventCard as EventCardType, sportLabels } from "@turf/domain";
import { Badge } from "./badge";
import { EventCard } from "./event-card";

export function BrowseShell({ events }: { events: EventCardType[] }) {
  const [query, setQuery] = useState("");
  const [sport, setSport] = useState<"all" | EventCardType["sport"]>("all");
  const deferredQuery = useDeferredValue(query);

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesSport = sport === "all" || event.sport === sport;
      const matchesQuery =
        deferredQuery.trim().length === 0 ||
        [event.title, event.city, event.venueName]
          .join(" ")
          .toLowerCase()
          .includes(deferredQuery.toLowerCase());

      return matchesSport && matchesQuery;
    });
  }, [deferredQuery, events, sport]);

  return (
    <section className="grid gap-8 lg:grid-cols-[0.82fr_1.18fr]">
      <aside className="mesh-panel h-fit rounded-[2rem] border border-white/70 p-6 shadow-card">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sea">
          Quick filters
        </p>
        <div className="mt-5 rounded-3xl bg-white p-4">
          <label className="text-sm font-semibold text-ink">Search city, venue, vibe</label>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Mumbai, Bandra, football..."
            className="mt-3 w-full rounded-2xl border border-ink/10 px-4 py-3 text-sm outline-none ring-0 placeholder:text-ink/35"
          />
        </div>
        <div className="mt-6">
          <label className="text-sm font-semibold text-ink">Sport moodboard</label>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              onClick={() => setSport("all")}
              className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] ${
                sport === "all" ? "bg-ink text-clay" : "border border-ink/10 bg-white text-ink/70"
              }`}
            >
              All
            </button>
            {Object.entries(sportLabels).map(([slug, label]) => (
              <button
                key={slug}
                onClick={() => setSport(slug as EventCardType["sport"])}
                className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] ${
                  sport === slug ? "bg-flare text-white" : "border border-ink/10 bg-white text-ink/70"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-6 rounded-3xl border border-ink/10 bg-white p-4">
          <p className="text-sm font-semibold text-ink">Vibe checks</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge tone="success">Paid hosts</Badge>
            <Badge>Seat transparency</Badge>
            <Badge tone="alert">Last-minute fills</Badge>
          </div>
        </div>
      </aside>

      <section>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sea">
              Browse live games
            </p>
            <h1 className="mt-3 font-[var(--font-heading)] text-4xl font-bold text-ink">
              Pull up to games that already feel organized
            </h1>
          </div>
          <Badge tone="success">{filteredEvents.length} matches</Badge>
        </div>

        {filteredEvents.length === 0 ? (
          <div className="mt-8 rounded-[2rem] border border-dashed border-ink/15 bg-white px-8 py-12 text-center shadow-card">
            <p className="text-lg font-semibold text-ink">No games match that filter yet.</p>
            <p className="mt-2 text-sm text-ink/55">
              Clear the search or create the first game in your area.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6">
            {filteredEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>
    </section>
  );
}

