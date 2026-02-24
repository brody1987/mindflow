import { Module } from '@nestjs/common';
import { FlowsController } from './flows.controller.js';
import { FlowsService } from './flows.service.js';
import { SupabaseService } from '../../config/supabase.config.js';

@Module({
  controllers: [FlowsController],
  providers: [FlowsService, SupabaseService],
  exports: [FlowsService],
})
export class FlowsModule {}
