import { Module } from '@nestjs/common';
import { OrganizationsController } from './organizations.controller.js';
import { OrganizationsService } from './organizations.service.js';
import { SupabaseService } from '../../config/supabase.config.js';

@Module({
  controllers: [OrganizationsController],
  providers: [OrganizationsService, SupabaseService],
  exports: [OrganizationsService],
})
export class OrganizationsModule {}
