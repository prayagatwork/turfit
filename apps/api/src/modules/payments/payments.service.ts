import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { CreatePaymentDto } from "./dto/create-payment.dto";
import { VerifyPaymentDto } from "./dto/verify-payment.dto";
import { NotificationsService } from "../notifications/notifications.service";

@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService
  ) {}

  async createPayment(registrationId: string, dto: CreatePaymentDto, actorUserId?: string) {
    const registration = await this.prisma.registration.findUnique({
      where: {
        id: registrationId
      },
      include: {
        payment: true
      }
    });

    if (!registration?.payment || (actorUserId && registration.userId !== actorUserId)) {
      throw new NotFoundException("Payment record not found for this registration");
    }

    const payment = await this.prisma.payment.update({
      where: {
        id: registration.payment.id
      },
      data: {
        amount: dto.amount,
        status: dto.proofObjectKey ? "pending_verification" : "unpaid",
        submittedAt: dto.proofObjectKey ? new Date() : null
      }
    });

    await this.prisma.registration.update({
      where: {
        id: registrationId
      },
      data: {
        status: dto.proofObjectKey ? "payment_submitted" : "payment_pending",
        requiresPaymentReview: Boolean(dto.proofObjectKey)
      }
    });

    return {
      paymentId: payment.id,
      registrationId,
      status: payment.status,
      submittedAt: payment.submittedAt?.toISOString() ?? null
    };
  }

  async getPlayerProofUploadUrl(registrationId: string, actorUserId?: string) {
    const registration = await this.prisma.registration.findUnique({
      where: {
        id: registrationId
      }
    });

    if (!registration || (actorUserId && registration.userId !== actorUserId)) {
      throw new NotFoundException("Registration not found");
    }

    return this.getUploadUrl();
  }

  async verifyPayment(paymentId: string, dto: VerifyPaymentDto, actorUserId?: string) {
    const payment = await this.prisma.payment.findUnique({
      where: {
        id: paymentId
      },
      include: {
        registration: true,
        event: {
          include: {
            venue: true
          }
        },
        user: {
          include: {
            profile: true
          }
        }
      }
    });

    if (!payment || (actorUserId && payment.event.hostUserId !== actorUserId)) {
      throw new NotFoundException("Payment not found");
    }

    const reviewedAt = new Date();
    const nextPaymentStatus =
      dto.decision === "cash_on_arrival" ? "cash_on_arrival" : dto.decision;
    const nextRegistrationStatus =
      dto.decision === "paid"
        ? "payment_verified"
        : dto.decision === "cash_on_arrival"
          ? "cash_on_arrival"
          : "payment_pending";

    const updatedPayment = await this.prisma.payment.update({
      where: {
        id: paymentId
      },
      data: {
        status: nextPaymentStatus,
        verifiedAt: dto.decision === "rejected" ? null : reviewedAt,
        rejectionReason: dto.decision === "rejected" ? (dto.reason ?? "Rejected by host") : null
      }
    });

    await this.prisma.registration.update({
      where: {
        id: payment.registrationId
      },
      data: {
        status: nextRegistrationStatus,
        cashExpected: dto.decision === "cash_on_arrival",
        requiresPaymentReview: dto.decision === "rejected",
        paymentDeadlineAt: dto.decision === "cash_on_arrival" ? null : undefined
      }
    });

    if (dto.decision === "paid") {
      await this.notificationsService.sendPaymentApprovedEmail({
        userId: payment.userId,
        email: payment.user.profile?.email ?? null,
        playerName:
          payment.user.profile?.displayName ??
          payment.user.profile?.fullName ??
          "Player",
        eventTitle: payment.event.title,
        startsAt: payment.event.startsAtUtc,
        venueName: payment.event.venue?.name ?? "Venue pending",
        amount: Number(updatedPayment.amount),
        paymentMode: payment.event.paymentMode
      });
    }

    return {
      paymentId,
      registrationId: payment.registrationId,
      status: updatedPayment.status,
      reviewedAt: reviewedAt.toISOString(),
      reason: dto.reason ?? null
    };
  }

  getUploadUrl() {
    return {
      uploadUrl: "https://example.com/upload-placeholder",
      objectKey: "uploads/proof-placeholder.png",
      expiresInSeconds: 300
    };
  }
}
