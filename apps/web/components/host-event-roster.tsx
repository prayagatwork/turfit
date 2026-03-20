"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { HostEventRoster } from "@turf/domain";
import { applyUnpaidAction, verifyPayment } from "../lib/api";
import { Badge } from "./badge";
import { formatCurrency, formatDateTime } from "../lib/format";

function statusTone(status: string) {
  if (
    status === "payment_verified" ||
    status === "paid" ||
    status === "joined" ||
    status === "checked_in"
  ) {
    return "success" as const;
  }

  if (
    status === "payment_pending" ||
    status === "payment_submitted" ||
    status === "unpaid" ||
    status === "waitlisted" ||
    status === "cash_on_arrival"
  ) {
    return "alert" as const;
  }

  return "neutral" as const;
}

export function HostEventRosterCard({ event }: { event: HostEventRoster }) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function runAction(action: () => Promise<void>) {
    startTransition(async () => {
      try {
        setFeedback(null);
        await action();
        router.refresh();
        setFeedback("Roster updated.");
      } catch (error) {
        setFeedback(error instanceof Error ? error.message : "Roster action failed.");
      }
    });
  }

  return (
    <section className="rounded-[2.5rem] border border-ink/10 bg-white p-8 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sea">
            {event.sport} roster
          </p>
          <h2 className="mt-3 text-3xl font-semibold text-ink">{event.title}</h2>
          <p className="mt-2 text-sm text-ink/58">
            {event.venueName} • {event.city} • {formatDateTime(event.startsAt)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge tone={event.seatsLeft <= 3 ? "alert" : "success"}>
            {event.confirmedCount}/{event.playerLimit} locked
          </Badge>
          <Badge>{event.waitlistCount} waitlist</Badge>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-4">
        <div className="rounded-3xl bg-clay p-4">
          <p className="text-sm text-ink/55">Confirmed or pending</p>
          <p className="mt-2 text-3xl font-bold text-ink">{event.registrations.length}</p>
        </div>
        <div className="rounded-3xl bg-clay p-4">
          <p className="text-sm text-ink/55">Seats left</p>
          <p className="mt-2 text-3xl font-bold text-ink">{event.seatsLeft}</p>
        </div>
        <div className="rounded-3xl bg-clay p-4">
          <p className="text-sm text-ink/55">Turf total</p>
          <p className="mt-2 text-3xl font-bold text-ink">{formatCurrency(event.turfPriceTotal)}</p>
        </div>
        <div className="rounded-3xl bg-clay p-4">
          <p className="text-sm text-ink/55">Payment mode</p>
          <p className="mt-2 text-lg font-bold capitalize text-ink">
            {event.paymentMode.replaceAll("_", " ")}
          </p>
          <p className="mt-1 text-sm text-ink/55">
            {formatCurrency(event.pricePerPlayer)} per player
          </p>
        </div>
      </div>

      {feedback ? <p className="mt-4 text-sm text-ink/65">{feedback}</p> : null}

      <div className="mt-8 overflow-hidden rounded-[2rem] border border-ink/10">
        <div className="grid grid-cols-[1.2fr_0.85fr_0.9fr_0.9fr_1.05fr] gap-3 border-b border-ink/10 bg-ink px-5 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-clay/78">
          <span>Player</span>
          <span>Status</span>
          <span>Payment</span>
          <span>Joined</span>
          <span>Host actions</span>
        </div>

        {event.registrations.length > 0 ? (
          event.registrations.map((registration) => (
            <div
              key={registration.registrationId}
              className="grid grid-cols-[1.2fr_0.85fr_0.9fr_0.9fr_1.05fr] gap-3 border-b border-ink/10 px-5 py-4 text-sm last:border-b-0"
            >
              <div>
                <p className="font-semibold text-ink">{registration.playerName}</p>
                <p className="mt-1 text-ink/55">
                  {registration.mobile ?? "No mobile"} • {registration.email ?? "No email"}
                </p>
                <p className="mt-1 text-xs uppercase tracking-[0.16em] text-ink/40">
                  {registration.source ?? "direct"}
                </p>
              </div>
              <div className="flex items-start">
                <Badge tone={statusTone(registration.status)}>
                  {registration.status.replaceAll("_", " ")}
                </Badge>
              </div>
              <div>
                <p className="font-semibold text-ink">{formatCurrency(registration.amount)}</p>
                <p className="mt-1 text-ink/55">
                  {registration.paymentStatus
                    ? registration.paymentStatus.replaceAll("_", " ")
                    : "free spot"}
                </p>
                {registration.paymentDeadlineAt ? (
                  <p className="mt-1 text-xs text-ink/45">
                    Due {formatDateTime(registration.paymentDeadlineAt)}
                  </p>
                ) : null}
              </div>
              <div>
                <p className="font-medium text-ink">{formatDateTime(registration.joinedAt)}</p>
                <p className="mt-1 text-ink/55">
                  {registration.attendanceStatus
                    ? registration.attendanceStatus.replaceAll("_", " ")
                    : "not checked in"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={isPending || !registration.paymentId}
                  onClick={() =>
                    runAction(async () => {
                      if (!registration.paymentId) {
                        throw new Error("This registration has no payment record.");
                      }

                      await verifyPayment(registration.paymentId, {
                        decision: "paid"
                      });
                    })
                  }
                  className="rounded-full bg-ink px-3 py-2 text-xs font-semibold text-clay disabled:opacity-50"
                >
                  Mark paid
                </button>
                <button
                  type="button"
                  disabled={isPending || !registration.paymentId}
                  onClick={() =>
                    runAction(async () => {
                      if (registration.paymentId) {
                        await verifyPayment(registration.paymentId, {
                          decision: "cash_on_arrival"
                        });
                        return;
                      }

                      await applyUnpaidAction(registration.registrationId, {
                        action: "cash_on_arrival",
                        reason: "Switched to cash collection"
                      });
                    })
                  }
                  className="rounded-full border border-ink/10 px-3 py-2 text-xs font-semibold text-ink disabled:opacity-50"
                >
                  Set cash
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    runAction(async () => {
                      await applyUnpaidAction(registration.registrationId, {
                        action: "remove",
                        reason: "Removed from host roster"
                      });
                    })
                  }
                  className="rounded-full border border-flare/20 px-3 py-2 text-xs font-semibold text-flare disabled:opacity-50"
                >
                  Remove
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="px-6 py-10 text-center">
            <p className="text-lg font-semibold text-ink">No one has locked a spot yet.</p>
            <p className="mt-2 text-sm text-ink/55">
              As joins come in, this roster becomes your live ops board.
            </p>
          </div>
        )}
      </div>

      {event.waitlist.length > 0 ? (
        <div className="mt-6 rounded-[2rem] border border-ink/10 bg-clay p-5">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-lg font-semibold text-ink">Waitlist</h3>
            <Badge tone="alert">{event.waitlist.length} queued</Badge>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {event.waitlist.map((entry) => (
              <div key={entry.waitlistEntryId} className="rounded-3xl bg-white p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-ink">{entry.playerName}</p>
                  <Badge tone={statusTone(entry.status)}>#{entry.position}</Badge>
                </div>
                <p className="mt-2 text-sm text-ink/55">
                  {entry.mobile ?? "No mobile"} • {entry.email ?? "No email"}
                </p>
                <p className="mt-2 text-xs uppercase tracking-[0.16em] text-ink/40">
                  {entry.status.replaceAll("_", " ")}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
