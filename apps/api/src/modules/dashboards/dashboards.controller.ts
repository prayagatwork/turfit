import { Controller, Get, Req } from "@nestjs/common";
import { requireSessionUser } from "../../auth/session-auth";
import { DashboardsService } from "./dashboards.service";

@Controller()
export class DashboardsController {
  constructor(private readonly dashboardsService: DashboardsService) {}

  @Get("host/dashboard")
  getHostDashboard(@Req() request: { headers: { "x-turf-session"?: string } }) {
    const user = requireSessionUser(request);
    return this.dashboardsService.getHostDashboard(user.userId);
  }

  @Get("host/events")
  getHostEvents(@Req() request: { headers: { "x-turf-session"?: string } }) {
    const user = requireSessionUser(request);
    return this.dashboardsService.getHostEvents(user.userId);
  }

  @Get("admin/analytics")
  getAdminAnalytics(@Req() request: { headers: { "x-turf-session"?: string } }) {
    requireSessionUser(request, "super_admin");
    return this.dashboardsService.getAdminAnalytics();
  }
}
