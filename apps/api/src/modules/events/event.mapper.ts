import { EventDetail as EventDetailView, EventCard as EventCardView } from "@turf/domain";
import { Prisma } from "@prisma/client";

const eventListInclude = {
  hostUser: {
    include: {
      profile: true,
      hostProfile: true
    }
  },
  sport: true,
  venue: true,
  details: true,
  capacity: true,
  qrAssets: {
    where: {
      active: true
    },
    orderBy: {
      version: "desc"
    },
    take: 1
  },
  rules: {
    orderBy: {
      sortOrder: "asc"
    }
  }
} satisfies Prisma.EventInclude;

export type EventRecord = Prisma.EventGetPayload<{
  include: typeof eventListInclude;
}>;

export function getEventInclude() {
  return eventListInclude;
}

export function mapEventCard(event: EventRecord): EventCardView {
  const confirmedCount = event.capacity?.confirmedCount ?? 0;
  const seatsLeft = Math.max(event.playerLimit - confirmedCount, 0);
  const displayStatus =
    seatsLeft > 0 && seatsLeft <= 3 && event.status === "published"
      ? "filling_fast"
      : event.status === "published"
        ? "open"
        : event.status;

  return {
    id: event.id,
    slug: event.slug,
    title: event.title,
    sport: event.sport.slug as EventCardView["sport"],
    city: event.city ?? event.venue?.city ?? "TBA",
    venueName: event.venue?.name ?? "Venue pending",
    startsAt: event.startsAtUtc.toISOString(),
    endsAt: event.endsAtUtc.toISOString(),
    pricePerPlayer: Number(event.pricePerPlayer),
    seatsLeft,
    playerLimit: event.playerLimit,
    skillLevel: (event.details?.skillLevel ?? "open") as EventCardView["skillLevel"],
    host: {
      name:
        event.hostUser.profile?.displayName ??
        event.hostUser.profile?.fullName ??
        "Host",
      rating: Number(event.hostUser.hostProfile?.ratingAvg ?? 4.8),
      gamesHosted: event.hostUser.hostProfile?.gamesHosted ?? 0,
      completionRate: Number(event.hostUser.hostProfile?.completionRate ?? 100),
      verificationLabel:
        event.hostUser.hostProfile?.verification === "verified"
          ? "Verified host"
          : "Host profile"
    },
    status: displayStatus as EventCardView["status"]
  };
}

export function mapEventDetail(event: EventRecord): EventDetailView {
  const card = mapEventCard(event);
  const qr = event.qrAssets[0];
  const venueAmenities = Array.isArray(event.venue?.amenities)
    ? event.venue.amenities.map((item) => String(item))
    : [];

  return {
    ...card,
    description: event.description,
    fullAddress: event.venue?.address ?? "Venue address pending",
    rules:
      event.rules.map((rule) => rule.body) ||
      event.details?.rulesText?.split("\n").filter(Boolean) ||
      [],
    amenities: venueAmenities,
    turfPriceTotal: Number(event.turfPriceTotal),
    paymentInstructions: {
      amount: Number(event.pricePerPlayer),
      currency: "INR",
      mode: event.paymentMode,
      upiId:
        event.paymentMode === "prepaid"
          ? (qr?.upiId ?? "Set in host dashboard")
          : "Cash collected at venue",
      qrLabel:
        event.paymentMode === "prepaid"
          ? "Pay and upload proof"
          : "Cash collected at the turf before kickoff",
      paymentDeadlineHours: event.paymentDueHoursBefore
    },
    reportingTime: event.reportingTimeMins
      ? `${event.reportingTimeMins} mins before start`
      : "15 mins before start",
    minimumPlayers: event.minimumPlayers,
    genderPreference: event.details?.genderPreference ?? undefined,
    ageRange:
      event.details?.ageMin || event.details?.ageMax
        ? `${event.details?.ageMin ?? "Any"}-${event.details?.ageMax ?? "Any"}`
        : undefined,
    hostMessage:
      event.details?.equipmentNotes ??
      "Bring your energy, pay on time, and use the announcement board for logistics."
  };
}
