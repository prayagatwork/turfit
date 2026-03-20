import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req
} from "@nestjs/common";
import { requireSessionUser } from "../../auth/session-auth";
import { CreateEventDto } from "./dto/create-event.dto";
import { UpdateEventDto } from "./dto/update-event.dto";
import { EventsService } from "./events.service";

@Controller("events")
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  listEvents(
    @Query("sport") sport?: string,
    @Query("city") city?: string,
    @Query("q") q?: string
  ) {
    return this.eventsService.listEvents({ sport, city, q });
  }

  @Get(":slug")
  getEventBySlug(@Param("slug") slug: string) {
    return this.eventsService.getBySlug(slug);
  }

  @Post()
  createEvent(
    @Body() dto: CreateEventDto,
    @Req() request: { headers: { "x-turf-session"?: string } }
  ) {
    const user = requireSessionUser(request);
    return this.eventsService.createEvent(dto, user.userId);
  }

  @Patch(":id")
  updateEvent(
    @Param("id") id: string,
    @Body() dto: UpdateEventDto,
    @Req() request: { headers: { "x-turf-session"?: string } }
  ) {
    const user = requireSessionUser(request);
    return this.eventsService.updateEvent(id, dto, user.userId);
  }

  @Post(":id/publish")
  publishEvent(
    @Param("id") id: string,
    @Req() request: { headers: { "x-turf-session"?: string } }
  ) {
    const user = requireSessionUser(request);
    return this.eventsService.publishEvent(id, user.userId);
  }
}
