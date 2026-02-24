import { Module } from '@nestjs/common';
import { APP_GUARD, APP_FILTER } from '@nestjs/core';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { SupabaseService } from './config/supabase.config.js';
import { JwtGuard } from './common/guards/jwt.guard.js';
import { RolesGuard } from './common/guards/roles.guard.js';
import { HttpExceptionFilter } from './common/filters/http-exception.filter.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { OrganizationsModule } from './modules/organizations/organizations.module.js';
import { TeamsModule } from './modules/teams/teams.module.js';
import { FlowsModule } from './modules/flows/flows.module.js';
import { TasksModule } from './modules/tasks/tasks.module.js';
import { MessagesModule } from './modules/messages/messages.module.js';
import { DecisionsModule } from './modules/decisions/decisions.module.js';
import { NotificationsModule } from './modules/notifications/notifications.module.js';
import { PerformanceModule } from './modules/performance/performance.module.js';
import { EventsModule } from './gateways/events.module.js';

@Module({
  imports: [
    AuthModule,
    OrganizationsModule,
    TeamsModule,
    FlowsModule,
    TasksModule,
    MessagesModule,
    DecisionsModule,
    NotificationsModule,
    PerformanceModule,
    EventsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    SupabaseService,
    {
      provide: APP_GUARD,
      useClass: JwtGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
  ],
})
export class AppModule {}
