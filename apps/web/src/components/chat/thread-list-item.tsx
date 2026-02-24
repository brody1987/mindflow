'use client';

import Link from 'next/link';
import { Star } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ROUTES } from '@/lib/constants';
import type { ThreadSummary } from '@/stores/chat-store';
import { formatRelativeTime } from './utils';

const threadTypeBadge: Record<string, { label: string; className: string }> = {
  task: { label: '태스크', className: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' },
  stage: { label: '단계', className: 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300' },
  flow: { label: '플로우', className: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300' },
  direct: { label: 'DM', className: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
  group: { label: '그룹', className: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300' },
};

function getInitials(name: string): string {
  return name.slice(0, 1);
}

interface ThreadListItemProps {
  thread: ThreadSummary;
}

export function ThreadListItem({ thread }: ThreadListItemProps) {
  const typeBadge = threadTypeBadge[thread.thread_type];
  const maxAvatars = 3;
  const visibleParticipants = thread.participants.slice(0, maxAvatars);
  const extraCount = thread.participants.length - maxAvatars;

  return (
    <Link
      href={`${ROUTES.CHAT}/${thread.id}`}
      className="flex items-start gap-3 rounded-lg border p-3 transition-colors hover:bg-accent"
    >
      <AvatarGroup className="shrink-0">
        {visibleParticipants.map((p) => (
          <Avatar key={p.id} size="sm">
            <AvatarFallback>{getInitials(p.full_name)}</AvatarFallback>
          </Avatar>
        ))}
        {extraCount > 0 && (
          <AvatarGroupCount>+{extraCount}</AvatarGroupCount>
        )}
      </AvatarGroup>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium">{thread.title}</span>
          {typeBadge && (
            <Badge variant="secondary" className={`shrink-0 text-[10px] ${typeBadge.className}`}>
              {typeBadge.label}
            </Badge>
          )}
          {thread.has_decision_pin && (
            <Star className="h-3.5 w-3.5 shrink-0 fill-yellow-400 text-yellow-400" />
          )}
        </div>
        {thread.last_message && (
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {thread.last_message}
          </p>
        )}
      </div>

      <div className="flex shrink-0 flex-col items-end gap-1">
        {thread.last_message_at && (
          <span className="text-[11px] text-muted-foreground">
            {formatRelativeTime(thread.last_message_at)}
          </span>
        )}
        {thread.unread_count > 0 && (
          <Badge className="h-5 min-w-5 justify-center rounded-full px-1.5 text-[10px]">
            {thread.unread_count}
          </Badge>
        )}
      </div>
    </Link>
  );
}
