import { IsNumber, IsOptional, IsString, Min } from "class-validator";

export class CreatePaymentDto {
  @IsNumber()
  @Min(0)
  amount!: number;

  @IsOptional()
  @IsString()
  proofObjectKey?: string;

  @IsOptional()
  @IsString()
  payerNote?: string;
}

