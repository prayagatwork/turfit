import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsEmail,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min
} from "class-validator";

const sports = ["football", "cricket", "badminton", "pickleball", "basketball"] as const;
const visibilities = ["public", "unlisted", "private_invite"] as const;
const approvalModes = ["auto_join", "request_to_join"] as const;
const skillLevels = ["beginner", "intermediate", "advanced", "open"] as const;
const paymentModes = ["prepaid", "cash_on_arrival"] as const;

export class CreateEventDto {
  @IsString()
  hostName!: string;

  @IsEmail()
  hostEmail!: string;

  @IsOptional()
  @IsString()
  hostPhone?: string;

  @IsString()
  title!: string;

  @IsEnum(sports)
  sport!: (typeof sports)[number];

  @IsString()
  description!: string;

  @IsString()
  venueName!: string;

  @IsString()
  fullAddress!: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsDateString()
  startsAt!: string;

  @IsDateString()
  endsAt!: string;

  @IsEnum(skillLevels)
  skillLevel!: (typeof skillLevels)[number];

  @IsInt()
  @Min(2)
  @Max(100)
  playerLimit!: number;

  @IsInt()
  @Min(2)
  minimumPlayers!: number;

  @IsNumber()
  @Min(0)
  turfPriceTotal!: number;

  @IsEnum(paymentModes)
  paymentMode!: (typeof paymentModes)[number];

  @IsEnum(visibilities)
  visibility!: (typeof visibilities)[number];

  @IsEnum(approvalModes)
  approvalMode!: (typeof approvalModes)[number];

  @IsBoolean()
  waitlistEnabled!: boolean;

  @IsOptional()
  @IsString({ each: true })
  rules?: string[];

  @IsOptional()
  @IsString({ each: true })
  amenities?: string[];

  @IsOptional()
  @IsString()
  paymentInstructions?: string;

  @IsOptional()
  @IsString()
  upiId?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(240)
  reportingTimeMins?: number;

  @IsOptional()
  @IsString()
  hostMessage?: string;
}
