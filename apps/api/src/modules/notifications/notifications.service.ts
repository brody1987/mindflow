import { Injectable, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../../config/supabase.config.js';

@Injectable()
export class NotificationsService {
  constructor(private readonly supabaseService: SupabaseService) {}

  private get db() {
    return this.supabaseService.admin;
  }

  async listNotifications(
    userId: string,
    page = 1,
    limit = 20,
  ) {
    const offset = (page - 1) * limit;

    const { data, error, count } = await this.db
      .from('notifications')
      .select('*', { count: 'exact' })
      .eq('recipient_id', userId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw new NotFoundException('Failed to list notifications');

    return {
      data: data ?? [],
      total: count ?? 0,
      page,
      limit,
      has_more: (count ?? 0) > offset + limit,
    };
  }

  async markAsRead(id: string, userId: string) {
    const { data, error } = await this.db
      .from('notifications')
      .update({
        is_read: true,
        read_at: new Date().toISOString(),
      })
      .eq('id', id)
      .eq('recipient_id', userId)
      .select()
      .single();

    if (error || !data) throw new NotFoundException('Notification not found');
    return data;
  }

  async markAllAsRead(userId: string) {
    const { error } = await this.db
      .from('notifications')
      .update({
        is_read: true,
        read_at: new Date().toISOString(),
      })
      .eq('recipient_id', userId)
      .eq('is_read', false);

    if (error) throw new NotFoundException('Failed to mark notifications');
    return { message: 'All notifications marked as read' };
  }
}
