import { Body, Controller, Get, Param, Post, Req } from "@nestjs/common";
import { requireSessionUser } from "../../auth/session-auth";
import { JoinEventDto } from "./dto/join-event.dto";
import { UnpaidActionDto } from "./dto/unpaid-action.dto";
import { RegistrationsService } from "./registrations.service";

@Controller()
export class RegistrationsController {
  constructor(private readonly registrationsService: RegistrationsService) {}

  @Get("player/dashboard")
  getPlayerDashboard(@Req() request: { headers: { "x-turf-session"?: string } }) {
    const user = requireSessionUser(request);
    return this.registrationsService.getPlayerDashboard(user.userId);
  }

  @Post("events/:id/join")
  joinEvent(
    @Param("id") id: string,
    @Body() dto: JoinEventDto,
    @Req() request: { headers: { "x-turf-session"?: string } }
  ) {
    const user = requireSessionUser(request);
    return this.registrationsService.joinEvent(id, dto, user.userId);
  }

  @Post("events/:id/leave")
  leaveEvent(
    @Param("id") id: string,
    @Body("reason") reason: string,
    @Req() request: { headers: { "x-turf-session"?: string } }
  ) {
    const user = requireSessionUser(request);
    return this.registrationsService.leaveEvent(id, reason, user.userId);
  }

  @Post("registrations/:id/unpaid-action")
  unpaidAction(
    @Param("id") id: string,
    @Body() dto: UnpaidActionDto,
    @Req() request: { headers: { "x-turf-session"?: string } }
  ) {
    const user = requireSessionUser(request);
    return this.registrationsService.unpaidAction(id, dto, user.userId);
  }
}
