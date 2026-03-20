import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { HealthController } from "./modules/health/health.controller";
import { PrismaModule } from "./prisma/prisma.module";
import { EventsModule } from "./modules/events/events.module";
import { RegistrationsModule } from "./modules/registrations/registrations.module";
import { PaymentsModule } from "./modules/payments/payments.module";
import { RemindersModule } from "./modules/reminders/reminders.module";
import { DashboardsModule } from "./modules/dashboards/dashboards.module";
import { NotificationsModule } from "./modules/notifications/notifications.module";
import { AuthModule } from "./modules/auth/auth.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true
    }),
    PrismaModule,
    EventsModule,
    AuthModule,
    RegistrationsModule,
    PaymentsModule,
    RemindersModule,
    DashboardsModule,
    NotificationsModule
  ],
  controllers: [HealthController]
})
export class AppModule {}
