import { IsDateString, IsEnum, IsOptional, IsString } from "class-validator";

const actions = ["remove", "cash_on_arrival", "extend_deadline", "message"] as const;

export class UnpaidActionDto {
  @IsEnum(actions)
  action!: (typeof actions)[number];

  @IsString()
  reason!: string;

  @IsOptional()
  @IsDateString()
  deadline?: string;

  @IsOptional()
  @IsString()
  message?: string;
}

