import { Injectable, NotFoundException } from "@nestjs/common";
import { sportLabels } from "@turf/domain";
import { PrismaService } from "../../prisma/prisma.service";
import { CreateEventDto } from "./dto/create-event.dto";
import { UpdateEventDto } from "./dto/update-event.dto";
import { getEventInclude, mapEventCard, mapEventDetail } from "./event.mapper";
import { shortCode, slugify } from "../../common/slug";

function calculatePricePerPlayer(turfPriceTotal: number, playerLimit: number) {
  if (playerLimit <= 0) {
    return 0;
  }

  return Math.ceil(turfPriceTotal / playerLimit);
}

@Injectable()
export class EventsService {
  constructor(private readonly prisma: PrismaService) {}

  async listEvents(filters?: { sport?: string; city?: string; q?: string }) {
    const events = await this.prisma.event.findMany({
      where: {
        visibility: "public",
        status: {
          in: ["published", "open", "filling_fast", "confirmed", "waitlist_open", "payment_pending"]
        },
        ...(filters?.sport ? { sport: { slug: filters.sport } } : {}),
        ...(filters?.city
          ? {
              OR: [
                { city: { contains: filters.city, mode: "insensitive" } },
                { venue: { city: { contains: filters.city, mode: "insensitive" } } }
              ]
            }
          : {}),
        ...(filters?.q
          ? {
              OR: [
                { title: { contains: filters.q, mode: "insensitive" } },
                { description: { contains: filters.q, mode: "insensitive" } },
                { venue: { name: { contains: filters.q, mode: "insensitive" } } }
              ]
            }
          : {})
      },
      include: getEventInclude(),
      orderBy: {
        startsAtUtc: "asc"
      }
    });

    return events.map(mapEventCard);
  }

  async getBySlug(slug: string) {
    const event = await this.prisma.event.findUnique({
      where: {
        slug
      },
      include: getEventInclude()
    });

    if (!event) {
      throw new NotFoundException("Event not found");
    }

    return mapEventDetail(event);
  }

  async createEvent(dto: CreateEventDto, actorUserId?: string) {
    const pricePerPlayer = calculatePricePerPlayer(dto.turfPriceTotal, dto.playerLimit);

    const sport = await this.prisma.sport.upsert({
      where: {
        slug: dto.sport
      },
      update: {},
      create: {
        slug: dto.sport,
        name: sportLabels[dto.sport]
      }
    });

    let effectiveHostUserId = actorUserId;

    if (actorUserId) {
      const actorUser = await this.prisma.user.findUnique({
        where: {
          id: actorUserId
        },
        include: {
          profile: true,
          hostProfile: true
        }
      });

      if (!actorUser) {
        throw new NotFoundException("User not found");
      }

      await this.prisma.user.update({
        where: {
          id: actorUserId
        },
        data: {
          profile: actorUser.profile
            ? {
                update: {
                  fullName: dto.hostName || actorUser.profile.fullName,
                  displayName:
                    dto.hostName ||
                    actorUser.profile.displayName ||
                    actorUser.profile.fullName,
                  email: dto.hostEmail || actorUser.profile.email,
                  mobile: dto.hostPhone || actorUser.profile.mobile
                }
              }
            : {
                create: {
                  fullName: dto.hostName,
                  displayName: dto.hostName,
                  email: dto.hostEmail,
                  mobile: dto.hostPhone
                }
              },
          hostProfile: actorUser.hostProfile
            ? undefined
            : {
                create: {
                  verification: "pending"
                }
              }
        }
      });
    } else {
      const hostProfile = await this.prisma.profile.findUnique({
        where: {
          email: dto.hostEmail
        },
        include: {
          user: {
            include: {
              hostProfile: true
            }
          }
        }
      });

      const hostUser =
        hostProfile?.user ??
        (await this.prisma.user.create({
          data: {
            role: "player",
            profile: {
              create: {
                fullName: dto.hostName,
                displayName: dto.hostName,
                email: dto.hostEmail,
                mobile: dto.hostPhone
              }
            },
            hostProfile: {
              create: {
                verification: "pending"
              }
            }
          },
          include: {
            profile: true,
            hostProfile: true
          }
        }));

      effectiveHostUserId = hostUser.id;

      if (hostProfile?.user && !hostProfile.user.hostProfile) {
        await this.prisma.hostProfile.create({
          data: {
            userId: hostProfile.user.id,
            verification: "pending"
          }
        });
      }
    }

    const venue = await this.prisma.venue.create({
      data: {
        name: dto.venueName,
        address: dto.fullAddress,
        city: dto.city ?? "TBA",
        amenities: dto.amenities ?? []
      }
    });

    const baseSlug = slugify(dto.title);
    const count = await this.prisma.event.count({
      where: {
        slug: {
          startsWith: baseSlug
        }
      }
    });
    const slug = count === 0 ? baseSlug : `${baseSlug}-${count + 1}`;

    if (!effectiveHostUserId) {
      throw new NotFoundException("User not found");
    }

    const hostUserId = effectiveHostUserId;

    const event = await this.prisma.event.create({
      data: {
        hostUserId,
        sportId: sport.id,
        venueId: venue.id,
        title: dto.title,
        slug,
        description: dto.description,
        city: dto.city,
        visibility: dto.visibility,
        approvalMode: dto.approvalMode,
        status: "published",
        startsAtUtc: new Date(dto.startsAt),
        endsAtUtc: new Date(dto.endsAt),
        reportingTimeMins: dto.reportingTimeMins ?? 15,
        playerLimit: dto.playerLimit,
        minimumPlayers: dto.minimumPlayers,
        turfPriceTotal: dto.turfPriceTotal,
        pricePerPlayer,
        paymentMode: dto.paymentMode,
        paymentDueHoursBefore: 12,
        waitlistEnabled: dto.waitlistEnabled,
        shareShortCode: shortCode(),
        details: {
          create: {
            skillLevel: dto.skillLevel,
            equipmentNotes: dto.hostMessage,
            rulesText: dto.rules?.join("\n"),
            genderPreference: "Open"
          }
        },
        rules: {
          create:
            dto.rules?.map((rule, index) => ({
              ruleType: "custom",
              title: `Rule ${index + 1}`,
              body: rule,
              sortOrder: index
            })) ?? []
        },
        capacity: {
          create: {
            confirmedCount: 0,
            reservedCount: 0,
            waitlistCount: 0
          }
        },
        qrAssets: dto.paymentMode === "prepaid" && dto.upiId
          ? {
              create: {
                version: 1,
                objectKey: `manual/${slug}/upi`,
                instructions: dto.paymentInstructions,
                upiId: dto.upiId,
                active: true
              }
            }
          : undefined
      },
      include: getEventInclude()
    });

    return mapEventDetail(event);
  }

  async updateEvent(id: string, dto: UpdateEventDto, actorUserId?: string) {
    const current = await this.prisma.event.findUnique({
      where: { id },
      include: {
        details: true,
        venue: true
      }
    });

    if (!current || (actorUserId && current.hostUserId !== actorUserId)) {
      throw new NotFoundException("Event not found");
    }

    if (dto.fullAddress || dto.venueName || dto.city || dto.amenities) {
      await this.prisma.venue.update({
        where: {
          id: current.venueId ?? ""
        },
        data: {
          ...(dto.fullAddress ? { address: dto.fullAddress } : {}),
          ...(dto.venueName ? { name: dto.venueName } : {}),
          ...(dto.city ? { city: dto.city } : {}),
          ...(dto.amenities ? { amenities: dto.amenities } : {})
        }
      });
    }

    const nextPlayerLimit = dto.playerLimit ?? current.playerLimit;
    const nextTurfPriceTotal =
      typeof dto.turfPriceTotal === "number"
        ? dto.turfPriceTotal
        : Number(current.turfPriceTotal);
    const nextPricePerPlayer = calculatePricePerPlayer(nextTurfPriceTotal, nextPlayerLimit);

    const event = await this.prisma.event.update({
      where: { id },
      data: {
        ...(dto.title ? { title: dto.title } : {}),
        ...(dto.description ? { description: dto.description } : {}),
        ...(dto.city ? { city: dto.city } : {}),
        ...(dto.startsAt ? { startsAtUtc: new Date(dto.startsAt) } : {}),
        ...(dto.endsAt ? { endsAtUtc: new Date(dto.endsAt) } : {}),
        ...(typeof dto.playerLimit === "number" ? { playerLimit: dto.playerLimit } : {}),
        ...(typeof dto.minimumPlayers === "number"
          ? { minimumPlayers: dto.minimumPlayers }
          : {}),
        ...(typeof dto.turfPriceTotal === "number"
          ? { turfPriceTotal: dto.turfPriceTotal }
          : {}),
        ...(typeof dto.turfPriceTotal === "number" || typeof dto.playerLimit === "number"
          ? { pricePerPlayer: nextPricePerPlayer }
          : {}),
        ...(dto.paymentMode ? { paymentMode: dto.paymentMode } : {}),
        ...(dto.visibility ? { visibility: dto.visibility } : {}),
        ...(dto.approvalMode ? { approvalMode: dto.approvalMode } : {}),
        ...(typeof dto.waitlistEnabled === "boolean"
          ? { waitlistEnabled: dto.waitlistEnabled }
          : {}),
        details: dto.skillLevel || dto.hostMessage
          ? {
              upsert: {
                create: {
                  skillLevel: dto.skillLevel ?? "open",
                  equipmentNotes: dto.hostMessage
                },
                update: {
                  ...(dto.skillLevel ? { skillLevel: dto.skillLevel } : {}),
                  ...(dto.hostMessage ? { equipmentNotes: dto.hostMessage } : {})
                }
              }
            }
          : undefined
      },
      include: getEventInclude()
    });

    return mapEventDetail(event);
  }

  async publishEvent(id: string, actorUserId?: string) {
    const existing = await this.prisma.event.findUnique({
      where: {
        id
      }
    });

    if (!existing || (actorUserId && existing.hostUserId !== actorUserId)) {
      throw new NotFoundException("Event not found");
    }

    const event = await this.prisma.event.update({
      where: {
        id
      },
      data: {
        status: "published"
      },
      include: getEventInclude()
    });

    return mapEventDetail(event);
  }
}
