export type SportSlug =
  | "football"
  | "cricket"
  | "badminton"
  | "pickleball"
  | "basketball";

export type SkillLevel = "beginner" | "intermediate" | "advanced" | "open";

export type EventVisibility = "public" | "unlisted" | "private_invite";

export type ApprovalMode = "auto_join" | "request_to_join";

export type PaymentMode = "prepaid" | "cash_on_arrival";

export type EventStatus =
  | "draft"
  | "published"
  | "open"
  | "filling_fast"
  | "full"
  | "waitlist_open"
  | "payment_pending"
  | "confirmed"
  | "at_risk"
  | "cancelled"
  | "completed";

export type RegistrationStatus =
  | "reserved"
  | "joined"
  | "payment_pending"
  | "payment_submitted"
  | "payment_verified"
  | "waitlisted"
  | "removed_non_payment"
  | "removed_manual"
  | "cancelled_by_player"
  | "cash_on_arrival"
  | "checked_in"
  | "no_show";

export interface HostTrustSummary {
  name: string;
  rating: number;
  gamesHosted: number;
  completionRate: number;
  verificationLabel: string;
}

export interface EventCard {
  id: string;
  slug: string;
  title: string;
  sport: SportSlug;
  city: string;
  venueName: string;
  startsAt: string;
  endsAt: string;
  pricePerPlayer: number;
  seatsLeft: number;
  playerLimit: number;
  skillLevel: SkillLevel;
  host: HostTrustSummary;
  status: EventStatus;
  distanceKm?: number;
}

export interface EventDetail extends EventCard {
  description: string;
  fullAddress: string;
  rules: string[];
  amenities: string[];
  turfPriceTotal: number;
  paymentInstructions: {
    amount: number;
    currency: string;
    mode: PaymentMode;
    upiId: string;
    qrLabel: string;
    paymentDeadlineHours: number;
  };
  reportingTime: string;
  minimumPlayers: number;
  genderPreference?: string;
  ageRange?: string;
  hostMessage: string;
}

export interface ReminderSummary {
  registrationId: string;
  playerName: string;
  amountDue: number;
  paymentDeadlineAt: string;
  actionRequired: boolean;
}

export interface CreateEventInput {
  hostName: string;
  hostEmail: string;
  hostPhone?: string;
  title: string;
  sport: SportSlug;
  description: string;
  venueName: string;
  fullAddress: string;
  city: string;
  startsAt: string;
  endsAt: string;
  skillLevel: SkillLevel;
  playerLimit: number;
  minimumPlayers: number;
  turfPriceTotal: number;
  paymentMode: PaymentMode;
  visibility: EventVisibility;
  approvalMode: ApprovalMode;
  waitlistEnabled: boolean;
  reportingTimeMins?: number;
  amenities?: string[];
  rules?: string[];
  paymentInstructions?: string;
  upiId?: string;
  hostMessage?: string;
}

export interface JoinEventInput {
  playerName: string;
  email: string;
  mobile?: string;
  source?: string;
  idempotencyKey: string;
}

export interface HostDashboardMetrics {
  activeEvents: number;
  paymentVerifiedRate: number;
  waitlistConversionRate: number;
  overdueRegistrations: number;
}

export interface HostRosterEntry {
  registrationId: string;
  paymentId: string | null;
  playerName: string;
  email: string | null;
  mobile: string | null;
  status: RegistrationStatus;
  joinedAt: string;
  paymentDeadlineAt: string | null;
  amount: number;
  paymentStatus: string | null;
  source: string | null;
  attendanceStatus: string | null;
}

export interface HostWaitlistEntry {
  waitlistEntryId: string;
  playerName: string;
  email: string | null;
  mobile: string | null;
  position: number;
  status: string;
}

export interface HostEventRoster {
  id: string;
  slug: string;
  title: string;
  sport: SportSlug;
  city: string;
  venueName: string;
  startsAt: string;
  endsAt: string;
  status: EventStatus;
  paymentMode: PaymentMode;
  turfPriceTotal: number;
  pricePerPlayer: number;
  playerLimit: number;
  seatsLeft: number;
  confirmedCount: number;
  waitlistCount: number;
  registrations: HostRosterEntry[];
  waitlist: HostWaitlistEntry[];
}

export interface PlayerRegistrationSummary {
  registrationId: string;
  eventId: string;
  eventSlug: string;
  eventTitle: string;
  sport: SportSlug;
  city: string;
  venueName: string;
  startsAt: string;
  endsAt: string;
  registrationStatus: RegistrationStatus;
  paymentStatus: string | null;
  amount: number;
  paymentDeadlineAt: string | null;
  joinedAt: string;
  attendanceStatus: string | null;
  canUploadPayment: boolean;
}

export interface PlayerWaitlistSummary {
  waitlistEntryId: string;
  eventId: string;
  eventSlug: string;
  eventTitle: string;
  sport: SportSlug;
  city: string;
  venueName: string;
  startsAt: string;
  position: number;
  status: string;
}

export interface PlayerDashboardData {
  reliabilityScore: number;
  upcomingGames: number;
  pendingPayments: number;
  attendanceRate: number;
  registrations: PlayerRegistrationSummary[];
  waitlist: PlayerWaitlistSummary[];
}

export interface AdminAnalytics {
  weeklyActivePlayers: number;
  weeklyActiveHosts: number;
  joinConversionRate: number;
  paymentCompletionRate: number;
  noShowRate: number;
}

export const sportLabels: Record<SportSlug, string> = {
  football: "Football",
  cricket: "Cricket",
  badminton: "Badminton",
  pickleball: "Pickleball",
  basketball: "Basketball"
};

export const sportSeed = Object.entries(sportLabels).map(([slug, name]) => ({
  slug: slug as SportSlug,
  name
}));
