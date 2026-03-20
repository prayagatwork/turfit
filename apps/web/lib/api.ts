import type {
  CreateEventInput,
  EventCard,
  EventDetail,
  HostEventRoster,
  HostDashboardMetrics,
  JoinEventInput,
  PlayerDashboardData
} from "@turf/domain";

function getApiBaseUrl() {
  if (process.env.API_HOSTPORT) {
    return `http://${process.env.API_HOSTPORT}/v1`;
  }

  return (
    process.env.API_URL ??
    process.env.NEXT_PUBLIC_API_URL ??
    "http://127.0.0.1:4000/v1"
  );
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const target = path.startsWith("/api/") ? path : `${getApiBaseUrl()}${path}`;
  const response = await fetch(target, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    },
    cache: "no-store"
  });

  if (!response.ok) {
    let details = "";

    try {
      details = await response.text();
    } catch {
      details = "";
    }

    throw new Error(
      details ? `API request failed with ${response.status}: ${details}` : `API request failed with ${response.status}`
    );
  }

  return response.json() as Promise<T>;
}

export async function getEvents() {
  try {
    return await request<EventCard[]>("/events");
  } catch {
    return [] as EventCard[];
  }
}

export async function getEventBySlug(slug: string) {
  try {
    return await request<EventDetail>(`/events/${slug}`);
  } catch {
    return null;
  }
}

export async function getHostDashboardMetrics(hostUserId?: string) {
  try {
    return await request<HostDashboardMetrics>("/host/dashboard");
  } catch {
    return {
      activeEvents: 0,
      paymentVerifiedRate: 0,
      waitlistConversionRate: 0,
      overdueRegistrations: 0
    } satisfies HostDashboardMetrics;
  }
}

export async function getHostEvents(hostUserId?: string) {
  try {
    return await request<HostEventRoster[]>("/host/events");
  } catch {
    return [] as HostEventRoster[];
  }
}

export async function createEvent(input: CreateEventInput) {
  const endpoint = typeof window === "undefined" ? "/events" : "/api/host/events";

  return request<EventDetail>(endpoint, {
    method: "POST",
    body: JSON.stringify(input)
  });
}

export async function joinEvent(eventId: string, input: JoinEventInput) {
  const endpoint =
    typeof window === "undefined"
      ? `/events/${eventId}/join`
      : `/api/player/events/${eventId}/join`;

  return request<{
    registrationId: string;
    status: string;
    seatType: string;
    paymentDeadlineAt?: string;
    paymentInstructions?: {
      amount: number;
      currency: string;
      mode: "prepaid" | "cash_on_arrival";
      upiId: string | null;
    };
    waitlistPosition?: number;
  }>(endpoint, {
    method: "POST",
    body: JSON.stringify(input)
  });
}

export async function leaveEvent(eventId: string, reason: string) {
  const endpoint =
    typeof window === "undefined"
      ? `/events/${eventId}/leave`
      : `/api/player/events/${eventId}/leave`;

  return request<{
    eventId: string;
    registrationId: string;
    status: string;
    reason: string;
  }>(endpoint, {
    method: "POST",
    body: JSON.stringify({ reason })
  });
}

export async function submitPlayerPayment(
  registrationId: string,
  input: {
    amount: number;
    proofObjectKey?: string;
    payerNote?: string;
  }
) {
  const endpoint =
    typeof window === "undefined"
      ? `/registrations/${registrationId}/payments`
      : `/api/player/registrations/${registrationId}/payments`;

  return request<{
    paymentId: string;
    registrationId: string;
    status: string;
    submittedAt: string | null;
  }>(endpoint, {
    method: "POST",
    body: JSON.stringify(input)
  });
}

export async function getPlayerDashboard() {
  return request<PlayerDashboardData>("/player/dashboard");
}

export async function verifyPayment(
  paymentId: string,
  input: {
    decision: "paid" | "rejected" | "cash_on_arrival";
    reason?: string;
  }
) {
  const endpoint =
    typeof window === "undefined"
      ? `/payments/${paymentId}/verify`
      : `/api/host/payments/${paymentId}/verify`;

  return request<{
    paymentId: string;
    registrationId: string;
    status: string;
    reviewedAt: string;
    reason: string | null;
  }>(endpoint, {
    method: "POST",
    body: JSON.stringify(input)
  });
}

export async function applyUnpaidAction(
  registrationId: string,
  input: {
    action: "remove" | "cash_on_arrival" | "extend_deadline" | "message";
    reason: string;
    deadline?: string;
    message?: string;
  }
) {
  const endpoint =
    typeof window === "undefined"
      ? `/registrations/${registrationId}/unpaid-action`
      : `/api/host/registrations/${registrationId}/unpaid-action`;

  return request(endpoint, {
    method: "POST",
    body: JSON.stringify(input)
  });
}
