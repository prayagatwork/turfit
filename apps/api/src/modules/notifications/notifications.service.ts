import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NotificationChannel } from "@prisma/client";
import nodemailer from "nodemailer";
import type SMTPTransport from "nodemailer/lib/smtp-transport";
import { PrismaService } from "../../prisma/prisma.service";

type PaymentApprovedEmailInput = {
  userId: string;
  email: string | null;
  playerName: string;
  eventTitle: string;
  startsAt: Date;
  venueName: string;
  amount: number;
  paymentMode: "prepaid" | "cash_on_arrival";
};

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private transporter:
    | nodemailer.Transporter<SMTPTransport.SentMessageInfo>
    | null
    | undefined;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService
  ) {}

  async sendPaymentApprovedEmail(input: PaymentApprovedEmailInput) {
    const subject = `Payment confirmed for ${input.eventTitle}`;
    const body = [
      `Hi ${input.playerName},`,
      "",
      `Your payment for ${input.eventTitle} has been confirmed.`,
      `Amount: INR ${input.amount.toFixed(0)}`,
      `Venue: ${input.venueName}`,
      `Starts: ${new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit"
      }).format(input.startsAt)}`,
      input.paymentMode === "cash_on_arrival"
        ? "Payment mode: cash on arrival"
        : "Payment mode: prepaid",
      "",
      "You are fully confirmed on the roster now.",
      "",
      "Team Turf"
    ].join("\n");

    let deliveryStatus = "queued";

    if (!input.email) {
      deliveryStatus = "failed_no_email";
    } else {
      const transport = this.getTransporter();

      if (!transport) {
        deliveryStatus = "skipped_smtp_not_configured";
      } else {
        try {
          await transport.sendMail({
            from:
              this.configService.get<string>("SMTP_FROM") ?? "hello@playturf.app",
            to: input.email,
            subject,
            text: body
          });
          deliveryStatus = "sent";
        } catch (error) {
          deliveryStatus = "failed";
          this.logger.error(
            `Payment confirmation email failed for user ${input.userId}`,
            error instanceof Error ? error.stack : undefined
          );
        }
      }
    }

    await this.prisma.notification.create({
      data: {
        userId: input.userId,
        channel: NotificationChannel.email,
        templateKey: "payment_confirmed",
        title: subject,
        body,
        deliveryStatus
      }
    });

    return {
      deliveryStatus
    };
  }

  private getTransporter() {
    if (this.transporter !== undefined) {
      return this.transporter;
    }

    const host = this.configService.get<string>("SMTP_HOST");
    const port = Number(this.configService.get<string>("SMTP_PORT") ?? "587");
    const user = this.configService.get<string>("SMTP_USER");
    const pass = this.configService.get<string>("SMTP_PASS");
    const secure = this.configService.get<string>("SMTP_SECURE") === "true";

    if (!host || !port || !user || !pass) {
      this.transporter = null;
      return this.transporter;
    }

    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: {
        user,
        pass
      }
    });

    return this.transporter;
  }
}
