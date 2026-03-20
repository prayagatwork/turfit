import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class RemindersService {
  constructor(private readonly prisma: PrismaService) {}

  async listUnpaidReviewQueue(eventId: string, actorUserId?: string) {
    const event = await this.prisma.event.findUnique({
      where: {
        id: eventId
      }
    });

    if (!event || (actorUserId && event.hostUserId !== actorUserId)) {
      throw new NotFoundException("Event not found");
    }

    const registrations = await this.prisma.registration.findMany({
      where: {
        eventId,
        status: {
          in: ["payment_pending", "payment_submitted"]
        }
      },
      include: {
        user: {
          include: {
            profile: true
          }
        },
        payment: true
      },
      orderBy: {
        paymentDeadlineAt: "asc"
      }
    });

    return {
      count: registrations.length,
      items: registrations.map((registration) => ({
        registrationId: registration.id,
        playerName:
          registration.user.profile?.displayName ??
          registration.user.profile?.fullName ??
          "Player",
        amountDue: Number(registration.payment?.amount ?? 0),
        paymentDeadlineAt:
          registration.paymentDeadlineAt?.toISOString() ?? new Date().toISOString(),
        actionRequired: true
      }))
    };
  }

  async sendReminder(eventId: string, type: string, actorUserId?: string) {
    const event = await this.prisma.event.findUnique({
      where: {
        id: eventId
      }
    });

    if (!event || (actorUserId && event.hostUserId !== actorUserId)) {
      throw new NotFoundException("Event not found");
    }

    const reminder = await this.prisma.reminder.create({
      data: {
        eventId,
        type: type === "payment_24h" ? "payment_24h" : "payment_12h_review",
        scheduledFor: new Date(),
        sentAt: new Date(),
        status: "sent",
        channel: "in_app"
      }
    });

    return {
      eventId,
      type,
      status: reminder.status,
      queuedAt: reminder.sentAt?.toISOString()
    };
  }
}
