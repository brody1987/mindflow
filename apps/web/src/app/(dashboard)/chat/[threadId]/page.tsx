'use client';

import { useEffect, useRef, use } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarGroup } from '@/components/ui/avatar';
import { useChatStore } from '@/stores/chat-store';
import { ROUTES } from '@/lib/constants';
import { MessageBubble } from '@/components/chat/message-bubble';
import { MessageInput } from '@/components/chat/message-input';
import { DecisionPinBadge } from '@/components/chat/decision-pin-badge';
import { AiSummaryButton } from '@/components/chat/ai-summary-button';
import { getInitials } from '@/components/chat/utils';

const threadTypeLabel: Record<string, string> = {
  task: '태스크',
  stage: '단계',
  flow: '플로우',
  direct: 'DM',
  group: '그룹',
};

export default function ChatThreadPage({
  params,
}: {
  params: Promise<{ threadId: string }>;
}) {
  const { threadId } = use(params);
  const router = useRouter();
  const {
    threads,
    messages,
    fetchThreads,
    fetchMessages,
    markAsRead,
    isLoadingMessages,
  } = useChatStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const thread = threads.find((t) => t.id === threadId);

  useEffect(() => {
    if (threads.length === 0) {
      fetchThreads();
    }
  }, [threads.length, fetchThreads]);

  useEffect(() => {
    fetchMessages(threadId);
    markAsRead(threadId);
  }, [threadId, fetchMessages, markAsRead]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const pinnedMessages = messages.filter((m) => m.is_pinned);

  const scrollToMessage = (messageId: string) => {
    const el = document.getElementById(`msg-${messageId}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="flex h-[calc(100vh-100px)] flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 border-b pb-3">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => router.push(ROUTES.CHAT)}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-lg font-semibold">
              {thread?.title ?? '대화'}
            </h2>
            {thread && (
              <Badge variant="outline" className="shrink-0 text-xs">
                {threadTypeLabel[thread.thread_type] ?? thread.thread_type}
              </Badge>
            )}
          </div>
          {thread && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Users className="h-3 w-3" />
              <span>참여자 {thread.participants.length}명</span>
              <AvatarGroup className="ml-1">
                {thread.participants.slice(0, 4).map((p) => (
                  <Avatar key={p.id} size="sm" className="!h-4 !w-4">
                    <AvatarFallback className="!text-[8px]">{getInitials(p.full_name)}</AvatarFallback>
                  </Avatar>
                ))}
              </AvatarGroup>
            </div>
          )}
        </div>

        <AiSummaryButton threadTitle={thread?.title ?? '대화'} />
      </div>

      {/* Pinned decisions */}
      {pinnedMessages.length > 0 && (
        <div className="space-y-1.5 border-b p-3">
          {pinnedMessages.map((msg) => (
            <DecisionPinBadge
              key={msg.id}
              message={msg}
              onScrollToMessage={scrollToMessage}
            />
          ))}
        </div>
      )}

      {/* Messages */}
      <ScrollArea className="flex-1 py-3">
        {isLoadingMessages ? (
          <div className="flex items-center justify-center py-12">
            <p className="text-sm text-muted-foreground">메시지를 불러오는 중...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <p className="text-sm text-muted-foreground">
              아직 메시지가 없습니다. 첫 메시지를 보내보세요!
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {messages.map((msg) => (
              <div key={msg.id} id={`msg-${msg.id}`}>
                <MessageBubble message={msg} />
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </ScrollArea>

      {/* Message input */}
      <MessageInput threadId={threadId} />
    </div>
  );
}
