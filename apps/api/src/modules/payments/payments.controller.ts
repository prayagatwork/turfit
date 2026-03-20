import { Body, Controller, Param, Post, Req } from "@nestjs/common";
import { requireSessionUser } from "../../auth/session-auth";
import { CreatePaymentDto } from "./dto/create-payment.dto";
import { VerifyPaymentDto } from "./dto/verify-payment.dto";
import { PaymentsService } from "./payments.service";

@Controller()
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post("events/:id/payment-qr/upload-url")
  getPaymentQrUploadUrl(
    @Param("id") id: string,
    @Req() request: { headers: { "x-turf-session"?: string } }
  ) {
    requireSessionUser(request);
    return {
      eventId: id,
      ...this.paymentsService.getUploadUrl()
    };
  }

  @Post("registrations/:id/payment-proofs/upload-url")
  async getProofUploadUrl(
    @Param("id") id: string,
    @Req() request: { headers: { "x-turf-session"?: string } }
  ) {
    const user = requireSessionUser(request);
    return {
      registrationId: id,
      ...(await this.paymentsService.getPlayerProofUploadUrl(id, user.userId))
    };
  }

  @Post("registrations/:id/payments")
  createPayment(
    @Param("id") id: string,
    @Body() dto: CreatePaymentDto,
    @Req() request: { headers: { "x-turf-session"?: string } }
  ) {
    const user = requireSessionUser(request);
    return this.paymentsService.createPayment(id, dto, user.userId);
  }

  @Post("payments/:id/verify")
  verifyPayment(
    @Param("id") id: string,
    @Body() dto: VerifyPaymentDto,
    @Req() request: { headers: { "x-turf-session"?: string } }
  ) {
    const user = requireSessionUser(request);
    return this.paymentsService.verifyPayment(id, dto, user.userId);
  }
}
