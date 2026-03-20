import { Injectable } from "@nestjs/common";
import type { HostEventRoster } from "@turf/domain";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class DashboardsService {
  constructor(private readonly prisma: PrismaService) {}

  async getHostDashboard(hostUserId?: string) {
    const [activeEvents, verifiedPayments, totalPayments, overdueRegistrations, waitlisted, totalRegistrations] =
      await Promise.all([
        this.prisma.event.count({
          where: {
            ...(hostUserId ? { hostUserId } : {}),
            status: {
              in: ["published", "open", "filling_fast", "confirmed", "waitlist_open"]
            }
          }
        }),
        this.prisma.payment.count({
          where: {
            ...(hostUserId ? { event: { hostUserId } } : {}),
            status: "paid"
          }
        }),
        this.prisma.payment.count({
          where: hostUserId ? { event: { hostUserId } } : undefined
        }),
        this.prisma.registration.count({
          where: {
            ...(hostUserId ? { event: { hostUserId } } : {}),
            status: {
              in: ["payment_pending", "payment_submitted"]
            }
          }
        }),
        this.prisma.waitlistEntry.count({
          where: {
            ...(hostUserId ? { event: { hostUserId } } : {}),
            status: "promoted"
          }
        }),
        this.prisma.registration.count({
          where: hostUserId ? { event: { hostUserId } } : undefined
        })
      ]);

    return {
      activeEvents,
      paymentVerifiedRate:
        totalPayments === 0 ? 0 : Math.round((verifiedPayments / totalPayments) * 100),
      waitlistConversionRate:
        totalRegistrations === 0 ? 0 : Math.round((waitlisted / totalRegistrations) * 100),
      overdueRegistrations
    };
  }

  async getHostEvents(hostUserId?: string): Promise<HostEventRoster[]> {
    const events = await this.prisma.event.findMany({
      where: hostUserId
        ? {
            hostUserId
          }
        : undefined,
      include: {
        sport: true,
        venue: true,
        capacity: true,
        registrations: {
          orderBy: [{ joinSequence: "asc" }, { joinedAt: "asc" }],
          include: {
            user: {
              include: {
                profile: true
              }
            },
            payment: true,
            attendance: true
          }
        },
        waitlistEntries: {
          orderBy: {
            position: "asc"
          }
        }
      },
      orderBy: {
        startsAtUtc: "asc"
      }
    });

    const waitlistUserIds = Array.from(
      new Set(events.flatMap((event) => event.waitlistEntries.map((entry) => entry.userId)))
    );

    const waitlistProfiles = waitlistUserIds.length
      ? await this.prisma.profile.findMany({
          where: {
            userId: {
              in: waitlistUserIds
            }
          }
        })
      : [];

    const waitlistProfileByUserId = new Map(
      waitlistProfiles.map((profile) => [profile.userId, profile] as const)
    );

    return events.map((event) => {
      const confirmedCount = event.registrations.filter((registration) =>
        [
          "joined",
          "payment_pending",
          "payment_submitted",
          "payment_verified",
          "cash_on_arrival",
          "checked_in"
        ].includes(registration.status)
      ).length;
      const seatsLeft = Math.max(event.playerLimit - confirmedCount, 0);

      return {
        id: event.id,
        slug: event.slug,
        title: event.title,
        sport: event.sport.slug as HostEventRoster["sport"],
        city: event.city ?? event.venue?.city ?? "TBA",
        venueName: event.venue?.name ?? "Venue pending",
        startsAt: event.startsAtUtc.toISOString(),
        endsAt: event.endsAtUtc.toISOString(),
        status: event.status as HostEventRoster["status"],
        paymentMode: event.paymentMode,
        turfPriceTotal: Number(event.turfPriceTotal),
        pricePerPlayer: Number(event.pricePerPlayer),
        playerLimit: event.playerLimit,
        seatsLeft,
        confirmedCount,
        waitlistCount: event.waitlistEntries.length,
        registrations: event.registrations.map((registration) => ({
          registrationId: registration.id,
          paymentId: registration.payment?.id ?? null,
          playerName:
            registration.user.profile?.displayName ??
            registration.user.profile?.fullName ??
            "Player",
          email: registration.user.profile?.email ?? null,
          mobile: registration.user.profile?.mobile ?? null,
          status: registration.status,
          joinedAt: registration.joinedAt.toISOString(),
          paymentDeadlineAt: registration.paymentDeadlineAt?.toISOString() ?? null,
          amount: Number(registration.payment?.amount ?? event.pricePerPlayer),
          paymentStatus: registration.payment?.status ?? null,
          source: registration.source ?? null,
          attendanceStatus: registration.attendance?.status ?? null
        })),
        waitlist: event.waitlistEntries.map((entry) => {
          const profile = waitlistProfileByUserId.get(entry.userId);

          return {
            waitlistEntryId: entry.id,
            playerName: profile?.displayName ?? profile?.fullName ?? "Player",
            email: profile?.email ?? null,
            mobile: profile?.mobile ?? null,
            position: entry.position,
            status: entry.status
          };
        })
      };
    });
  }

  async getAdminAnalytics() {
    const recentThreshold = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const [weeklyActivePlayers, weeklyActiveHosts, joinCount, paymentCount, paidCount, noShowCount] =
      await Promise.all([
        this.prisma.registration.findMany({
          where: {
            joinedAt: {
              gte: recentThreshold
            }
          },
          distinct: ["userId"],
          select: {
            userId: true
          }
        }),
        this.prisma.event.findMany({
          where: {
            createdAt: {
              gte: recentThreshold
            }
          },
          distinct: ["hostUserId"],
          select: {
            hostUserId: true
          }
        }),
        this.prisma.registration.count(),
        this.prisma.payment.count(),
        this.prisma.payment.count({
          where: {
            status: "paid"
          }
        }),
        this.prisma.attendance.count({
          where: {
            status: "no_show"
          }
        })
      ]);

    return {
      weeklyActivePlayers: weeklyActivePlayers.length,
      weeklyActiveHosts: weeklyActiveHosts.length,
      joinConversionRate: joinCount === 0 ? 0 : 100,
      paymentCompletionRate: paymentCount === 0 ? 0 : Math.round((paidCount / paymentCount) * 100),
      noShowRate: joinCount === 0 ? 0 : Number(((noShowCount / joinCount) * 100).toFixed(1))
    };
  }
}
