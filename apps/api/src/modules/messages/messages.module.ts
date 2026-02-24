import { Module } from '@nestjs/common';
import { MessagesController } from './messages.controller.js';
import { MessagesService } from './messages.service.js';
import { SupabaseService } from '../../config/supabase.config.js';

@Module({
  controllers: [MessagesController],
  providers: [MessagesService, SupabaseService],
  exports: [MessagesService],
})
export class MessagesModule {}
