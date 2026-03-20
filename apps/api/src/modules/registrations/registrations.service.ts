import {
  ConflictException,
  Injectable,
  NotFoundException
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import type { PlayerDashboardData } from "@turf/domain";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/library";
import { PrismaService } from "../../prisma/prisma.service";
import { JoinEventDto } from "./dto/join-event.dto";
import { UnpaidActionDto } from "./dto/unpaid-action.dto";

@Injectable()
export class RegistrationsService {
  constructor(private readonly prisma: PrismaService) {}

  async joinEvent(eventId: string, dto: JoinEventDto, actorUserId?: string) {
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      include: {
        capacity: true,
        venue: true,
        qrAssets: {
          where: { active: true },
          orderBy: { version: "desc" },
          take: 1
        }
      }
    });

    if (!event) {
      throw new NotFoundException("Event does not exist");
    }

    if (actorUserId) {
      const actor = await this.prisma.user.findUnique({
        where: {
          id: actorUserId
        },
        include: {
          profile: true
        }
      });

      if (!actor) {
        throw new NotFoundException("User not found");
      }

      if (actor.profile?.email && actor.profile.email !== dto.email) {
        throw new ConflictException("Use the same email as your account to join games.");
      }

      if (dto.mobile && actor.profile?.mobile && actor.profile.mobile !== dto.mobile) {
        throw new ConflictException("Use the same mobile number as your account to join games.");
      }

      await this.prisma.user.update({
        where: {
          id: actorUserId
        },
        data: {
          profile: actor.profile
            ? {
                update: {
                  fullName: dto.playerName || actor.profile.fullName,
                  displayName:
                    dto.playerName ||
                    actor.profile.displayName ||
                    actor.profile.fullName,
                  ...(actor.profile.email ? {} : { email: dto.email }),
                  ...(actor.profile.mobile || !dto.mobile ? {} : { mobile: dto.mobile })
                }
              }
            : {
                create: {
                  fullName: dto.playerName,
                  displayName: dto.playerName,
                  email: dto.email,
                  mobile: dto.mobile
                }
              }
        }
      });

      return this.completeJoin(eventId, actorUserId, dto.source);
    }

    const matchingProfiles = await this.prisma.profile.findMany({
      where: {
        OR: [
          { email: dto.email },
          ...(dto.mobile ? [{ mobile: dto.mobile }] : [])
        ]
      },
      include: {
        user: true
      }
    });

    if (matchingProfiles.length > 1) {
      throw new ConflictException(
        "That email or mobile is linked to multiple profiles. Use one consistent identity."
      );
    }

    let player = matchingProfiles[0]?.user;

    if (player && matchingProfiles[0]) {
      const profile = matchingProfiles[0];
      await this.prisma.profile.update({
        where: {
          id: profile.id
        },
        data: {
          fullName: profile.fullName || dto.playerName,
          displayName: profile.displayName || dto.playerName,
          ...(profile.email ? {} : { email: dto.email }),
          ...(profile.mobile || !dto.mobile ? {} : { mobile: dto.mobile })
        }
      });
    }

    if (!player) {
      try {
        player = await this.prisma.user.create({
          data: {
            role: "player",
            profile: {
              create: {
                fullName: dto.playerName,
                displayName: dto.playerName,
                email: dto.email,
                mobile: dto.mobile
              }
            }
          }
        });
      } catch (error: unknown) {
        if (
          error instanceof PrismaClientKnownRequestError &&
          error.code === "P2002"
        ) {
          throw new ConflictException(
            "That email or mobile is already in use. Try joining with the same details you used before."
          );
        }

        throw error;
      }
    }

    return this.completeJoin(eventId, player.id, dto.source);
  }

  private async completeJoin(eventId: string, playerUserId: string, source?: string) {
    const joinResult = await this.prisma.$transaction(
      async (tx) => {
        const existing = await tx.registration.findFirst({
          where: {
            eventId,
            userId: playerUserId,
            status: {
              in: [
                "joined",
                "payment_pending",
                "payment_submitted",
                "payment_verified",
                "cash_on_arrival"
              ]
            }
          }
        });

        if (existing) {
          return {
            registrationId: existing.id,
            status: existing.status,
            seatType: "existing"
          };
        }

        const freshEvent = await tx.event.findUnique({
          where: { id: eventId },
          include: {
            capacity: true,
            qrAssets: {
              where: { active: true },
              orderBy: { version: "desc" },
              take: 1
            }
          }
        });

        if (!freshEvent) {
          throw new NotFoundException("Event does not exist");
        }

        const confirmedCount = freshEvent.capacity?.confirmedCount ?? 0;

        if (confirmedCount >= freshEvent.playerLimit) {
          if (!freshEvent.waitlistEnabled) {
            return {
              code: "SEAT_UNAVAILABLE",
              message: "Event is full",
              waitlistEnabled: false
            };
          }

          const lastPosition = await tx.waitlistEntry.aggregate({
            where: { eventId },
            _max: { position: true }
          });

          const waitlist = await tx.waitlistEntry.create({
            data: {
              eventId,
              userId: playerUserId,
              position: (lastPosition._max.position ?? 0) + 1,
              status: "waiting"
            }
          });

          await tx.eventCapacity.upsert({
            where: { eventId },
            create: {
              eventId,
              waitlistCount: 1
            },
            update: {
              waitlistCount: {
                increment: 1
              }
            }
          });

          return {
            registrationId: waitlist.id,
            status: "waitlisted",
            seatType: "waitlist",
            waitlistPosition: waitlist.position
          };
        }

        const lastSequence = await tx.registration.aggregate({
          where: { eventId },
          _max: { joinSequence: true }
        });

        const paymentDeadlineAt = new Date(
          Math.min(
            freshEvent.startsAtUtc.getTime() - 12 * 60 * 60 * 1000,
            Date.now() + 12 * 60 * 60 * 1000
          )
        );
        const requiresPrepaid =
          Number(freshEvent.pricePerPlayer) > 0 && freshEvent.paymentMode === "prepaid";
        const expectsCash =
          Number(freshEvent.pricePerPlayer) > 0 && freshEvent.paymentMode === "cash_on_arrival";

        const registration = await tx.registration.create({
          data: {
            eventId,
            userId: playerUserId,
            status: requiresPrepaid
              ? "payment_pending"
              : expectsCash
                ? "cash_on_arrival"
                : "joined",
            joinSequence: (lastSequence._max.joinSequence ?? 0) + 1,
            paymentDeadlineAt: requiresPrepaid ? paymentDeadlineAt : null,
            source,
            cashExpected: expectsCash
          }
        });

        await tx.eventCapacity.upsert({
          where: { eventId },
          create: {
            eventId,
            confirmedCount: 1
          },
          update: {
            confirmedCount: {
              increment: 1
            }
          }
        });

        if (Number(freshEvent.pricePerPlayer) > 0) {
          await tx.payment.create({
            data: {
              registrationId: registration.id,
              eventId,
              userId: playerUserId,
              amount: freshEvent.pricePerPlayer,
              status: expectsCash ? "cash_on_arrival" : "unpaid",
              hostQrVersion: freshEvent.qrAssets[0]?.version ?? 1
            }
          });
        }

        return {
          registrationId: registration.id,
          status: registration.status,
          seatType: "confirmed",
          paymentDeadlineAt: requiresPrepaid ? paymentDeadlineAt.toISOString() : undefined,
          paymentInstructions: {
            amount: Number(freshEvent.pricePerPlayer),
            currency: "INR",
            mode: freshEvent.paymentMode,
            upiId:
              freshEvent.paymentMode === "prepaid"
                ? (freshEvent.qrAssets[0]?.upiId ?? null)
                : null
          }
        };
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable
      }
    );

    return joinResult;
  }

  async getPlayerDashboard(userId: string): Promise<PlayerDashboardData> {
    const [profile, registrations, waitlistEntries, attendanceCounts] = await Promise.all([
      this.prisma.profile.findUnique({
        where: {
          userId
        }
      }),
      this.prisma.registration.findMany({
        where: {
          userId,
          status: {
            notIn: ["removed_non_payment", "removed_manual"]
          }
        },
        include: {
          event: {
            include: {
              sport: true,
              venue: true
            }
          },
          payment: true,
          attendance: true
        },
        orderBy: [
          { event: { startsAtUtc: "asc" } },
          { joinedAt: "desc" }
        ]
      }),
      this.prisma.waitlistEntry.findMany({
        where: {
          userId,
          status: "waiting"
        },
        include: {
          event: {
            include: {
              sport: true,
              venue: true
            }
          }
        },
        orderBy: [
          { event: { startsAtUtc: "asc" } },
          { position: "asc" }
        ]
      }),
      this.prisma.attendance.groupBy({
        by: ["status"],
        where: {
          registration: {
            userId
          }
        },
        _count: {
          _all: true
        }
      })
    ]);

    const checkedInCount =
      attendanceCounts.find((item) => item.status === "checked_in")?._count._all ?? 0;
    const noShowCount =
      attendanceCounts.find((item) => item.status === "no_show")?._count._all ?? 0;
    const attendanceBase = checkedInCount + noShowCount;
    const attendanceRate =
      attendanceBase === 0 ? 100 : Math.round((checkedInCount / attendanceBase) * 100);

    const now = Date.now();

    return {
      reliabilityScore: profile?.reliabilityScore ?? 80,
      upcomingGames: registrations.filter((registration) => registration.event.startsAtUtc.getTime() >= now).length,
      pendingPayments: registrations.filter((registration) =>
        ["payment_pending", "payment_submitted"].includes(registration.status)
      ).length,
      attendanceRate,
      registrations: registrations.map((registration) => ({
        registrationId: registration.id,
        eventId: registration.eventId,
        eventSlug: registration.event.slug,
        eventTitle: registration.event.title,
        sport: registration.event.sport.slug as PlayerDashboardData["registrations"][number]["sport"],
        city: registration.event.city ?? registration.event.venue?.city ?? "TBA",
        venueName: registration.event.venue?.name ?? "Venue pending",
        startsAt: registration.event.startsAtUtc.toISOString(),
        endsAt: registration.event.endsAtUtc.toISOString(),
        registrationStatus: registration.status,
        paymentStatus: registration.payment?.status ?? null,
        amount: Number(registration.payment?.amount ?? registration.event.pricePerPlayer),
        paymentDeadlineAt: registration.paymentDeadlineAt?.toISOString() ?? null,
        joinedAt: registration.joinedAt.toISOString(),
        attendanceStatus: registration.attendance?.status ?? null,
        canUploadPayment:
          registration.event.paymentMode === "prepaid" &&
          ["payment_pending", "payment_submitted"].includes(registration.status)
      })),
      waitlist: waitlistEntries.map((entry) => ({
        waitlistEntryId: entry.id,
        eventId: entry.eventId,
        eventSlug: entry.event.slug,
        eventTitle: entry.event.title,
        sport: entry.event.sport.slug as PlayerDashboardData["waitlist"][number]["sport"],
        city: entry.event.city ?? entry.event.venue?.city ?? "TBA",
        venueName: entry.event.venue?.name ?? "Venue pending",
        startsAt: entry.event.startsAtUtc.toISOString(),
        position: entry.position,
        status: entry.status
      }))
    };
  }

  async leaveEvent(eventId: string, reason: string, actorUserId?: string) {
    const registration = await this.prisma.registration.findFirst({
      where: {
        eventId,
        ...(actorUserId ? { userId: actorUserId } : {}),
        status: {
          in: [
            "joined",
            "payment_pending",
            "payment_submitted",
            "payment_verified",
            "cash_on_arrival"
          ]
        }
      },
      include: {
        payment: true
      }
    });

    if (!registration) {
      throw new NotFoundException("Registration not found");
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.registration.update({
        where: {
          id: registration.id
        },
        data: {
          status: "cancelled_by_player",
          removedReason: reason || "Cancelled by player",
          cashExpected: false,
          requiresPaymentReview: false
        }
      });

      await tx.eventCapacity.updateMany({
        where: {
          eventId
        },
        data: {
          confirmedCount: {
            decrement: 1
          }
        }
      });

      if (registration.payment) {
        await tx.payment.update({
          where: {
            id: registration.payment.id
          },
          data: {
            status:
              registration.payment.status === "paid"
                ? "refunded"
                : registration.payment.status === "cash_on_arrival"
                  ? "cash_on_arrival"
                  : "unpaid"
          }
        });
      }
    });

    return {
      eventId,
      registrationId: registration.id,
      status: "cancelled_by_player",
      reason
    };
  }

  async unpaidAction(registrationId: string, dto: UnpaidActionDto, actorUserId?: string) {
    const registration = await this.prisma.registration.findUnique({
      where: {
        id: registrationId
      },
      include: {
        payment: true,
        event: true
      }
    });

    if (!registration || (actorUserId && registration.event.hostUserId !== actorUserId)) {
      throw new NotFoundException("Registration not found");
    }

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.registration.update({
        where: {
          id: registrationId
        },
        data: {
          ...(dto.action === "remove"
            ? {
                status: "removed_non_payment",
                removedReason: dto.reason,
                cashExpected: false
              }
            : {}),
          ...(dto.action === "cash_on_arrival"
            ? {
                status: "cash_on_arrival",
                cashExpected: true,
                requiresPaymentReview: false
              }
            : {}),
          ...(dto.action === "extend_deadline" && dto.deadline
            ? {
                paymentDeadlineAt: new Date(dto.deadline),
                requiresPaymentReview: false
              }
            : {}),
          ...(dto.action === "message"
            ? {
                requiresPaymentReview: true
              }
            : {})
        }
      });

      if (registration.payment) {
        await tx.payment.update({
          where: {
            id: registration.payment.id
          },
          data: {
            ...(dto.action === "remove"
              ? {
                  status: "rejected",
                  rejectionReason: dto.reason
                }
              : {}),
            ...(dto.action === "cash_on_arrival"
              ? {
                  status: "cash_on_arrival",
                  rejectionReason: null
                }
              : {}),
            ...(dto.action === "extend_deadline"
              ? {
                  status: "unpaid"
                }
              : {})
          }
        });
      }

      if (dto.action === "remove") {
        await tx.eventCapacity.update({
          where: {
            eventId: registration.eventId
          },
          data: {
            confirmedCount: {
              decrement: 1
            }
          }
        });
      }

      return updated;
    });
  }
}
