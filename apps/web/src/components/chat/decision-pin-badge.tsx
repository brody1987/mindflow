'use client';

import { Star } from 'lucide-react';
import type { ChatMessage } from '@/stores/chat-store';
import { formatMessageTime } from './utils';

interface DecisionPinBadgeProps {
  message: ChatMessage;
  onScrollToMessage?: (messageId: string) => void;
}

export function DecisionPinBadge({ message, onScrollToMessage }: DecisionPinBadgeProps) {
  const senderName = message.sender?.display_name ?? message.sender?.full_name ?? '알 수 없음';

  return (
    <button
      onClick={() => onScrollToMessage?.(message.id)}
      className="flex w-full items-start gap-2 rounded-lg border border-yellow-200 bg-yellow-50 p-2.5 text-left transition-colors hover:bg-yellow-100 dark:border-yellow-800 dark:bg-yellow-950 dark:hover:bg-yellow-900"
    >
      <Star className="mt-0.5 h-4 w-4 shrink-0 fill-yellow-400 text-yellow-500" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold text-yellow-700 dark:text-yellow-300">결정사항</span>
        </div>
        <p className="mt-0.5 truncate text-xs text-foreground">
          {message.pin_summary ?? message.content.slice(0, 60)}
        </p>
        <p className="mt-0.5 text-[10px] text-muted-foreground">
          {senderName} · {formatMessageTime(message.created_at)}
        </p>
      </div>
    </button>
  );
}
