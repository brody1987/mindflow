import { Module } from '@nestjs/common';
import { PerformanceController } from './performance.controller.js';
import { PerformanceService } from './performance.service.js';
import { SupabaseService } from '../../config/supabase.config.js';

@Module({
  controllers: [PerformanceController],
  providers: [PerformanceService, SupabaseService],
  exports: [PerformanceService],
})
export class PerformanceModule {}
