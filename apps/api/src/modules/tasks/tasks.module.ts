import { Module } from '@nestjs/common';
import { TasksController } from './tasks.controller.js';
import { TasksService } from './tasks.service.js';
import { SupabaseService } from '../../config/supabase.config.js';

@Module({
  controllers: [TasksController],
  providers: [TasksService, SupabaseService],
  exports: [TasksService],
})
export class TasksModule {}
