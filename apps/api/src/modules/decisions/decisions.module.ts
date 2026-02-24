import { Module } from '@nestjs/common';
import { DecisionsController } from './decisions.controller.js';
import { DecisionsService } from './decisions.service.js';
import { SupabaseService } from '../../config/supabase.config.js';

@Module({
  controllers: [DecisionsController],
  providers: [DecisionsService, SupabaseService],
  exports: [DecisionsService],
})
export class DecisionsModule {}
