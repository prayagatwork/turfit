import { IsEmail, IsOptional, IsString, IsUUID } from "class-validator";

export class JoinEventDto {
  @IsString()
  playerName!: string;

  @IsEmail()
  email!: string;

  @IsOptional()
  @IsString()
  mobile?: string;

  @IsOptional()
  @IsString()
  source?: string;

  @IsUUID()
  idempotencyKey!: string;
}
