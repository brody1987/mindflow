'use client';

import { useEffect, useState } from 'react';
import { Search, MessageSquare } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useChatStore } from '@/stores/chat-store';
import { ThreadListItem } from '@/components/chat/thread-list-item';

export default function ChatPage() {
  const { threads, fetchThreads, isLoadingThreads } = useChatStore();
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchThreads();
  }, [fetchThreads]);

  const filteredThreads = threads.filter((thread) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      thread.title.toLowerCase().includes(q) ||
      thread.last_message?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold tracking-tight">소통</h2>
        <p className="text-muted-foreground">프로젝트와 연결된 대화 채널</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="대화 검색..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {isLoadingThreads ? (
        <div className="flex items-center justify-center py-12">
          <p className="text-sm text-muted-foreground">불러오는 중...</p>
        </div>
      ) : filteredThreads.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 py-16">
          <div className="rounded-full bg-muted p-4">
            <MessageSquare className="h-8 w-8 text-muted-foreground" />
          </div>
          <div className="text-center">
            <p className="font-medium">아직 소통 채널이 없습니다</p>
            <p className="mt-1 text-sm text-muted-foreground">
              플로우나 태스크에서 대화를 시작해보세요
            </p>
          </div>
        </div>
      ) : (
        <ScrollArea className="h-[calc(100vh-220px)]">
          <div className="space-y-2">
            {filteredThreads.map((thread) => (
              <ThreadListItem key={thread.id} thread={thread} />
            ))}
          </div>
        </ScrollArea>
      )}
    </div>
  );
}
