import { Body, Controller, Get, Param, Post, Req } from "@nestjs/common";
import { requireSessionUser } from "../../auth/session-auth";
import { RemindersService } from "./reminders.service";

@Controller("events")
export class RemindersController {
  constructor(private readonly remindersService: RemindersService) {}

  @Get(":id/unpaid-review")
  async getUnpaidReviewQueue(
    @Param("id") id: string,
    @Req() request: { headers: { "x-turf-session"?: string } }
  ) {
    const user = requireSessionUser(request);
    return {
      eventId: id,
      ...(await this.remindersService.listUnpaidReviewQueue(id, user.userId))
    };
  }

  @Post(":id/reminders/send")
  async sendReminder(
    @Param("id") id: string,
    @Body("type") type: string,
    @Req() request: { headers: { "x-turf-session"?: string } }
  ) {
    const user = requireSessionUser(request);
    return this.remindersService.sendReminder(id, type, user.userId);
  }
}
