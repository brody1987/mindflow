'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useChatStore } from '@/stores/chat-store';
import { ROUTES } from '@/lib/constants';
import { MessageBubble } from './message-bubble';
import { MessageInput } from './message-input';

interface ChatPanelProps {
  threadId: string;
}

export function ChatPanel({ threadId }: ChatPanelProps) {
  const { messages, fetchMessages, isLoadingMessages } = useChatStore();

  useEffect(() => {
    fetchMessages(threadId);
  }, [threadId, fetchMessages]);

  const recentMessages = messages.slice(-5);

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border">
      <div className="flex items-center justify-between border-b px-3 py-2">
        <h4 className="text-sm font-medium">소통</h4>
        <Button variant="ghost" size="xs" asChild>
          <Link href={`${ROUTES.CHAT}/${threadId}`}>
            전체 보기
            <ArrowRight className="ml-1 h-3 w-3" />
          </Link>
        </Button>
      </div>

      <ScrollArea className="flex-1 p-2">
        {isLoadingMessages ? (
          <div className="flex items-center justify-center py-8">
            <p className="text-xs text-muted-foreground">불러오는 중...</p>
          </div>
        ) : recentMessages.length === 0 ? (
          <div className="flex items-center justify-center py-8">
            <p className="text-xs text-muted-foreground">아직 메시지가 없습니다</p>
          </div>
        ) : (
          <div className="space-y-1">
            {recentMessages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
          </div>
        )}
      </ScrollArea>

      <MessageInput threadId={threadId} compact />
    </div>
  );
}
