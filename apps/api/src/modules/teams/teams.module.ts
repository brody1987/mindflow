import { Module } from '@nestjs/common';
import { TeamsController } from './teams.controller.js';
import { TeamsService } from './teams.service.js';
import { SupabaseService } from '../../config/supabase.config.js';

@Module({
  controllers: [TeamsController],
  providers: [TeamsService, SupabaseService],
  exports: [TeamsService],
})
export class TeamsModule {}
