import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { SupabaseService } from '../../config/supabase.config.js';
import { SendMessageDto, PinMessageDto } from './messages.dto.js';

@Injectable()
export class MessagesService {
  constructor(private readonly supabaseService: SupabaseService) {}

  private get db() {
    return this.supabaseService.admin;
  }

  async listThreads(organizationId: string) {
    const { data, error } = await this.db
      .from('message_threads')
      .select('*, messages(count)')
      .eq('organization_id', organizationId)
      .eq('is_archived', false)
      .order('updated_at', { ascending: false });

    if (error) throw new NotFoundException('Failed to list threads');
    return data;
  }

  async getMessages(threadId: string, limit = 50, cursor?: string) {
    let query = this.db
      .from('messages')
      .select('*, profiles:sender_id(id, full_name, avatar_url)')
      .eq('thread_id', threadId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (cursor) {
      query = query.lt('created_at', cursor);
    }

    const { data, error } = await query;
    if (error) throw new NotFoundException('Thread not found');

    return {
      data: data ?? [],
      next_cursor:
        data && data.length === limit
          ? data[data.length - 1].created_at
          : null,
      has_more: (data?.length ?? 0) === limit,
    };
  }

  async sendMessage(
    threadId: string,
    senderId: string,
    dto: SendMessageDto,
  ) {
    const { data, error } = await this.db
      .from('messages')
      .insert({
        thread_id: threadId,
        sender_id: senderId,
        content: dto.content,
        message_type: dto.message_type || 'text',
        parent_id: dto.parent_id,
        mentions: dto.mentions || [],
        response_deadline: dto.response_deadline,
      })
      .select()
      .single();

    if (error) throw new BadRequestException('Failed to send message');

    await this.db
      .from('message_threads')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', threadId);

    return data;
  }

  async pinMessage(
    threadId: string,
    messageId: string,
    userId: string,
    dto: PinMessageDto,
  ) {
    const { data, error } = await this.db
      .from('decision_pins')
      .insert({
        message_id: messageId,
        thread_id: threadId,
        pinned_by: userId,
        summary: dto.summary,
        pin_type: dto.pin_type || 'decision',
      })
      .select()
      .single();

    if (error) throw new BadRequestException('Failed to pin message');
    return data;
  }

  async markAsRead(threadId: string, messageId: string, userId: string) {
    const { data: message } = await this.db
      .from('messages')
      .select('read_by')
      .eq('id', messageId)
      .single();

    if (!message) throw new NotFoundException('Message not found');

    const readBy = (message.read_by as Array<{ profile_id: string; read_at: string }>) || [];
    const alreadyRead = readBy.some(
      (r: { profile_id: string }) => r.profile_id === userId,
    );

    if (!alreadyRead) {
      readBy.push({
        profile_id: userId,
        read_at: new Date().toISOString(),
      });

      await this.db
        .from('messages')
        .update({ read_by: readBy })
        .eq('id', messageId);
    }

    return { message: 'Marked as read' };
  }
}
