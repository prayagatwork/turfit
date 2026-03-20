"use client";
import { useMemo, useState, useTransition } from "react";
import type { CreateEventInput, PaymentMode, SportSlug } from "@turf/domain";
import { createEvent, joinEvent } from "../lib/api";
import { formatCurrency, formatDateTime } from "../lib/format";

const initialState: CreateEventInput = {
  hostName: "",
  hostEmail: "",
  hostPhone: "",
  title: "",
  sport: "football",
  description: "",
  venueName: "",
  fullAddress: "",
  city: "",
  startsAt: "",
  endsAt: "",
  skillLevel: "intermediate",
  playerLimit: 14,
  minimumPlayers: 10,
  turfPriceTotal: 4900,
  paymentMode: "prepaid",
  visibility: "public",
  approvalMode: "auto_join",
  waitlistEnabled: true,
  reportingTimeMins: 20,
  amenities: [],
  rules: [],
  paymentInstructions: "Pay by UPI and upload proof inside the event page.",
  upiId: "",
  hostMessage: "Arrive early. Teams are locked at reporting time."
};

const sportOptions: SportSlug[] = [
  "football",
  "cricket",
  "badminton",
  "pickleball",
  "basketball"
];

const scalarFields: Array<{
  label: string;
  key:
    | "hostName"
    | "hostEmail"
    | "hostPhone"
    | "title"
    | "venueName"
    | "city"
    | "startsAt"
    | "endsAt"
    | "turfPriceTotal"
    | "playerLimit"
    | "minimumPlayers"
    | "upiId";
}> = [
  { label: "Host name", key: "hostName" },
  { label: "Host email", key: "hostEmail" },
  { label: "Host phone", key: "hostPhone" },
  { label: "Event title", key: "title" },
  { label: "Venue name", key: "venueName" },
  { label: "City", key: "city" },
  { label: "Start time", key: "startsAt" },
  { label: "End time", key: "endsAt" },
  { label: "Turf price total", key: "turfPriceTotal" },
  { label: "Player limit", key: "playerLimit" },
  { label: "Minimum players", key: "minimumPlayers" },
  { label: "UPI ID", key: "upiId" }
];

export function CreateEventForm({
  hostIdentity
}: {
  hostIdentity?: {
    fullName: string;
    email: string;
  };
}) {
  const [form, setForm] = useState<CreateEventInput>({
    ...initialState,
    hostName: hostIdentity?.fullName ?? initialState.hostName,
    hostEmail: hostIdentity?.email ?? initialState.hostEmail
  });
  const [ruleDraft, setRuleDraft] = useState("");
  const [amenityDraft, setAmenityDraft] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [createdLink, setCreatedLink] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const previewDate =
    form.startsAt && form.endsAt
      ? `${formatDateTime(form.startsAt)} to ${formatDateTime(form.endsAt)}`
      : "Choose date and time";

  const derivedPricePerPlayer = useMemo(() => {
    if (!form.playerLimit) {
      return 0;
    }

    return Math.ceil((form.turfPriceTotal || 0) / form.playerLimit);
  }, [form.playerLimit, form.turfPriceTotal]);

  const canSubmit = useMemo(() => {
    return Boolean(
      form.hostName &&
        form.hostEmail &&
        form.title &&
        form.city &&
        form.venueName &&
        form.fullAddress &&
        form.startsAt &&
        form.endsAt &&
        form.turfPriceTotal > 0 &&
        form.playerLimit > 1 &&
        (form.paymentMode === "cash_on_arrival" || form.upiId)
    );
  }, [form]);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_0.82fr]">
      <div className="rounded-[2.5rem] border border-ink/10 bg-white p-8 shadow-card">
        <div className="grid gap-4 md:grid-cols-2">
          {scalarFields.map(({ label, key }) => (
            <label key={key} className="rounded-3xl border border-ink/10 bg-clay p-4">
              <span className="text-sm font-semibold text-ink">{label}</span>
              <input
                type={
                  key === "hostEmail"
                    ? "email"
                    : key === "startsAt" || key === "endsAt"
                      ? "datetime-local"
                    : typeof form[key as keyof CreateEventInput] === "number"
                        ? "number"
                        : "text"
                }
                value={String(form[key] ?? "")}
                disabled={
                  (key === "hostName" || key === "hostEmail") && Boolean(hostIdentity) ||
                  (key === "upiId" && form.paymentMode === "cash_on_arrival")
                }
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    [key]:
                      key === "turfPriceTotal" ||
                      key === "playerLimit" ||
                      key === "minimumPlayers"
                        ? Number(event.target.value)
                        : event.target.value
                  }))
                }
                className="mt-3 w-full rounded-2xl border border-ink/10 bg-white px-4 py-3 text-sm outline-none disabled:cursor-not-allowed disabled:bg-white/60"
              />
            </label>
          ))}
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="rounded-3xl border border-ink/10 bg-clay p-4">
            <span className="text-sm font-semibold text-ink">Sport</span>
            <select
              value={form.sport}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  sport: event.target.value as SportSlug
                }))
              }
              className="mt-3 w-full rounded-2xl border border-ink/10 bg-white px-4 py-3 text-sm outline-none"
            >
              {sportOptions.map((sport) => (
                <option key={sport} value={sport}>
                  {sport}
                </option>
              ))}
            </select>
          </label>

          <label className="rounded-3xl border border-ink/10 bg-clay p-4">
            <span className="text-sm font-semibold text-ink">Skill level</span>
            <select
              value={form.skillLevel}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  skillLevel: event.target.value as CreateEventInput["skillLevel"]
                }))
              }
              className="mt-3 w-full rounded-2xl border border-ink/10 bg-white px-4 py-3 text-sm outline-none"
            >
              {["beginner", "intermediate", "advanced", "open"].map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="rounded-3xl border border-ink/10 bg-clay p-4">
            <span className="text-sm font-semibold text-ink">Payment mode</span>
            <select
              value={form.paymentMode}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  paymentMode: event.target.value as PaymentMode,
                  upiId:
                    event.target.value === "cash_on_arrival" ? "" : current.upiId
                }))
              }
              className="mt-3 w-full rounded-2xl border border-ink/10 bg-white px-4 py-3 text-sm outline-none"
            >
              <option value="prepaid">Prepaid</option>
              <option value="cash_on_arrival">Cash on arrival</option>
            </select>
          </label>

          <div className="rounded-3xl border border-ink/10 bg-clay p-4">
            <span className="text-sm font-semibold text-ink">Auto-calculated price</span>
            <p className="mt-3 text-3xl font-bold text-ink">
              {formatCurrency(derivedPricePerPlayer)}
            </p>
            <p className="mt-2 text-sm text-ink/60">
              Turf total {formatCurrency(form.turfPriceTotal || 0)} divided by {form.playerLimit} players.
            </p>
          </div>
        </div>

        <label className="mt-4 block rounded-3xl border border-ink/10 bg-clay p-4">
          <span className="text-sm font-semibold text-ink">Full address</span>
          <textarea
            value={form.fullAddress}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                fullAddress: event.target.value
              }))
            }
            className="mt-3 min-h-24 w-full rounded-2xl border border-ink/10 bg-white px-4 py-3 text-sm outline-none"
          />
        </label>

        <label className="mt-4 block rounded-3xl border border-ink/10 bg-clay p-4">
          <span className="text-sm font-semibold text-ink">Description</span>
          <textarea
            value={form.description}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                description: event.target.value
              }))
            }
            className="mt-3 min-h-28 w-full rounded-2xl border border-ink/10 bg-white px-4 py-3 text-sm outline-none"
          />
        </label>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-ink/10 bg-clay p-4">
            <span className="text-sm font-semibold text-ink">Rules</span>
            <div className="mt-3 flex gap-2">
              <input
                value={ruleDraft}
                onChange={(event) => setRuleDraft(event.target.value)}
                className="w-full rounded-2xl border border-ink/10 bg-white px-4 py-3 text-sm outline-none"
                placeholder="No slide tackles"
              />
              <button
                type="button"
                onClick={() => {
                  if (!ruleDraft.trim()) return;
                  setForm((current) => ({
                    ...current,
                    rules: [...(current.rules ?? []), ruleDraft.trim()]
                  }));
                  setRuleDraft("");
                }}
                className="rounded-full bg-ink px-4 py-3 text-sm font-semibold text-clay"
              >
                Add
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {(form.rules ?? []).map((rule) => (
                <span key={rule} className="rounded-full border border-ink/10 bg-white px-3 py-2 text-xs">
                  {rule}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-ink/10 bg-clay p-4">
            <span className="text-sm font-semibold text-ink">Amenities</span>
            <div className="mt-3 flex gap-2">
              <input
                value={amenityDraft}
                onChange={(event) => setAmenityDraft(event.target.value)}
                className="w-full rounded-2xl border border-ink/10 bg-white px-4 py-3 text-sm outline-none"
                placeholder="Parking"
              />
              <button
                type="button"
                onClick={() => {
                  if (!amenityDraft.trim()) return;
                  setForm((current) => ({
                    ...current,
                    amenities: [...(current.amenities ?? []), amenityDraft.trim()]
                  }));
                  setAmenityDraft("");
                }}
                className="rounded-full bg-flare px-4 py-3 text-sm font-semibold text-white"
              >
                Add
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {(form.amenities ?? []).map((amenity) => (
                <span key={amenity} className="rounded-full border border-ink/10 bg-white px-3 py-2 text-xs">
                  {amenity}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button
            type="button"
            disabled={!canSubmit || isPending}
            onClick={() =>
              startTransition(async () => {
                try {
                  setMessage(null);
                  const created = await createEvent(form);
                  setCreatedLink(`/events/${created.slug}`);
                  setMessage("Game created and ready to share.");
                  setForm({
                    ...initialState,
                    hostName: hostIdentity?.fullName ?? initialState.hostName,
                    hostEmail: hostIdentity?.email ?? initialState.hostEmail
                  });
                } catch {
                  setMessage("Event creation failed. Check turf total, payment mode, and API config.");
                }
              })
            }
            className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-clay disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending ? "Publishing..." : "Publish game"}
          </button>
          {message ? <p className="text-sm text-ink/65">{message}</p> : null}
          {createdLink ? (
            <a href={createdLink} className="text-sm font-semibold text-sea">
              Open event page
            </a>
          ) : null}
        </div>
      </div>

      <aside className="space-y-6">
        <div className="mesh-panel rounded-[2rem] border border-white/70 p-6 shadow-card">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sea">Live preview</p>
          <h2 className="mt-3 text-3xl font-semibold text-ink">
            {form.title || "Your next game"}
          </h2>
          <p className="mt-2 text-sm text-ink/62">{previewDate}</p>
          <p className="mt-5 text-sm text-ink/70">
            {form.description || "A tight, organized game with clear payment flow and no messy group chat follow-up."}
          </p>
          <div className="mt-6 grid gap-3 text-sm">
            <div className="rounded-3xl bg-white p-4">
              <p className="text-ink/45">Price per player</p>
              <p className="mt-1 text-xl font-semibold text-ink">
                {formatCurrency(derivedPricePerPlayer)}
              </p>
            </div>
            <div className="rounded-3xl bg-white p-4">
              <p className="text-ink/45">Player cap</p>
              <p className="mt-1 text-xl font-semibold text-ink">
                {form.playerLimit} players
              </p>
            </div>
            <div className="rounded-3xl bg-white p-4">
              <p className="text-ink/45">Payment collection</p>
              <p className="mt-1 text-sm font-medium capitalize text-ink">
                {form.paymentMode.replaceAll("_", " ")}
              </p>
            </div>
            <div className="rounded-3xl bg-white p-4">
              <p className="text-ink/45">Host vibe</p>
              <p className="mt-1 text-sm font-medium text-ink">
                {form.hostMessage || "Disciplined, social, and on time."}
              </p>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

export function JoinPanel({
  eventId,
  pricePerPlayer,
  paymentMode,
  upiId,
  initialIdentity,
  loginHref
}: {
  eventId: string;
  pricePerPlayer: number;
  paymentMode: PaymentMode;
  upiId: string;
  initialIdentity?: {
    fullName: string;
    email: string;
    mobile?: string;
  };
  loginHref: string;
}) {
  const [playerName, setPlayerName] = useState(initialIdentity?.fullName ?? "");
  const [email, setEmail] = useState(initialIdentity?.email ?? "");
  const [mobile, setMobile] = useState(initialIdentity?.mobile ?? "");
  const [result, setResult] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-4">
      {initialIdentity ? (
        <p className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-clay/78">
          Using your account details. You can still adjust them before locking the spot.
        </p>
      ) : (
        <div className="rounded-2xl border border-flare/20 bg-white/5 px-4 py-3 text-sm text-clay/78">
          Login is required before joining so your player identity, payments, and attendance stay tied
          to one account.
          <div className="mt-3">
            <a href={loginHref} className="font-semibold text-mint underline underline-offset-4">
              Login to lock your slot
            </a>
          </div>
        </div>
      )}
      <input
        value={playerName}
        onChange={(event) => setPlayerName(event.target.value)}
        placeholder="Your name"
        className="w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-clay placeholder:text-clay/40 outline-none"
      />
      <input
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="Email"
        className="w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-clay placeholder:text-clay/40 outline-none"
      />
      <input
        value={mobile}
        onChange={(event) => setMobile(event.target.value)}
        placeholder="Mobile"
        className="w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-clay placeholder:text-clay/40 outline-none"
      />
      <button
        disabled={!initialIdentity || !playerName || !email || isPending}
        onClick={() =>
          startTransition(async () => {
            try {
              const response = await joinEvent(eventId, {
                playerName,
                email,
                mobile,
                source: "event_page",
                idempotencyKey: crypto.randomUUID()
              });

              if (response.status === "waitlisted") {
                setResult(`Waitlisted at #${response.waitlistPosition}. We'll notify you if a seat opens.`);
                return;
              }

              setResult(
                response.paymentInstructions?.mode === "prepaid"
                  ? `Seat locked. Pay ${formatCurrency(pricePerPlayer)} to ${response.paymentInstructions.upiId ?? upiId} and wait for host verification.`
                  : response.paymentInstructions?.mode === "cash_on_arrival" || paymentMode === "cash_on_arrival"
                    ? `Seat locked. Carry ${formatCurrency(pricePerPlayer)} in cash and pay the host at the turf.`
                    : "Seat locked. You are in."
              );
            } catch (error) {
              setResult(
                error instanceof Error
                  ? `Join failed. ${error.message}`
                  : "Join failed. Make sure the API and database are running."
              );
            }
          })
        }
        className="w-full rounded-full bg-flare px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? "Locking slot..." : initialIdentity ? "Lock my slot" : "Login required"}
      </button>
      {result ? <p className="text-sm text-clay/78">{result}</p> : null}
    </div>
  );
}
