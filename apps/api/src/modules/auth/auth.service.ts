import {
  ConflictException,
  Injectable,
  UnauthorizedException
} from "@nestjs/common";
import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { PrismaService } from "../../prisma/prisma.service";
import { LoginDto } from "./dto/login.dto";
import { RegisterHostDto } from "./dto/register-host.dto";

function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, storedHash: string) {
  const [salt, key] = storedHash.split(":");

  if (!salt || !key) {
    return false;
  }

  const derived = scryptSync(password, salt, 64);
  const stored = Buffer.from(key, "hex");

  if (derived.length !== stored.length) {
    return false;
  }

  return timingSafeEqual(derived, stored);
}

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async registerAccount(dto: RegisterHostDto) {
    const existingProfile = await this.prisma.profile.findUnique({
      where: {
        email: dto.email
      },
      include: {
        user: {
          include: {
            hostProfile: true,
            profile: true
          }
        }
      }
    });

    if (existingProfile?.user.passwordHash) {
      throw new ConflictException("An account with that email already exists");
    }

    const passwordHash = hashPassword(dto.password);

    if (!existingProfile?.user) {
      const user = await this.prisma.user.create({
        data: {
          role: "player",
          passwordHash,
          profile: {
            create: {
              fullName: dto.fullName,
              displayName: dto.fullName,
              email: dto.email,
              mobile: dto.phone
            }
          }
        },
        include: {
          profile: true
        }
      });

      return {
        userId: user.id,
        role: user.role,
        email: user.profile?.email ?? dto.email,
        fullName:
          user.profile?.displayName ??
          user.profile?.fullName ??
          dto.fullName,
        mobile: user.profile?.mobile ?? dto.phone ?? null
      };
    }

    const user = await this.prisma.user.update({
        where: {
          id: existingProfile.user.id
        },
        data: {
          passwordHash,
          profile: {
            update: {
              fullName: existingProfile.fullName || dto.fullName,
              displayName: existingProfile.displayName || dto.fullName,
              email: existingProfile.email || dto.email,
              mobile: existingProfile.mobile || dto.phone
            }
          }
        },
        include: {
          profile: true
        }
      });

    return {
      userId: user.id,
      role: user.role,
      email: user.profile?.email ?? dto.email,
      fullName:
        user.profile?.displayName ??
        user.profile?.fullName ??
        dto.fullName,
      mobile: user.profile?.mobile ?? dto.phone ?? null
    };
  }

  async registerHost(dto: RegisterHostDto) {
    return this.registerAccount(dto);
  }

  async login(dto: LoginDto) {
    const profile = await this.prisma.profile.findUnique({
      where: {
        email: dto.email
      },
      include: {
        user: {
          include: {
            profile: true
          }
        }
      }
    });

    if (!profile?.user.passwordHash) {
      throw new UnauthorizedException("Invalid email or password");
    }

    if (!verifyPassword(dto.password, profile.user.passwordHash)) {
      throw new UnauthorizedException("Invalid email or password");
    }

    return {
      userId: profile.user.id,
      role: profile.user.role,
      email: profile.user.profile?.email ?? dto.email,
      fullName:
        profile.user.profile?.displayName ??
        profile.user.profile?.fullName ??
        "User",
      mobile: profile.user.profile?.mobile ?? null
    };
  }
}
