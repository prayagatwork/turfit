import { IsIn, IsOptional, IsString } from "class-validator";

export class VerifyPaymentDto {
  @IsIn(["paid", "rejected", "cash_on_arrival"])
  decision!: "paid" | "rejected" | "cash_on_arrival";

  @IsOptional()
  @IsString()
  reason?: string;
}

