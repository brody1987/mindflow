'use client';

import { useState } from 'react';
import { Star, Pin, FileIcon, Paperclip } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useChatStore } from '@/stores/chat-store';
import type { ChatMessage } from '@/stores/chat-store';
import { formatMessageTime, formatFileSize, getInitials, highlightMentions } from './utils';

interface MessageBubbleProps {
  message: ChatMessage;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const { currentUserId, pinMessage, unpinMessage } = useChatStore();
  const [isHovered, setIsHovered] = useState(false);

  // System messages
  if (message.message_type === 'system') {
    return (
      <div className="flex justify-center py-2">
        <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
          {message.content}
        </span>
      </div>
    );
  }

  const isOwn = message.sender_id === currentUserId;
  const senderName = message.sender?.display_name ?? message.sender?.full_name ?? '알 수 없음';
  const contentParts = highlightMentions(message.content);

  const handlePin = () => {
    if (message.is_pinned) {
      unpinMessage(message.id);
    } else {
      pinMessage(message.id, message.content.slice(0, 50));
    }
  };

  return (
    <div
      className={`group flex gap-2 px-2 py-1 ${isOwn ? 'flex-row-reverse' : ''}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {!isOwn && (
        <Avatar size="sm" className="mt-1 shrink-0">
          <AvatarFallback>{getInitials(senderName)}</AvatarFallback>
        </Avatar>
      )}

      <div className={`max-w-[70%] ${isOwn ? 'items-end' : 'items-start'} flex flex-col`}>
        {!isOwn && (
          <div className="mb-0.5 flex items-center gap-1.5">
            <span className="text-xs font-medium">{senderName}</span>
            <span className="text-[10px] text-muted-foreground">
              {formatMessageTime(message.created_at)}
            </span>
          </div>
        )}

        <div className="relative">
          {message.is_pinned && (
            <div className="mb-1 flex items-center gap-1">
              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
              <span className="text-[10px] font-medium text-yellow-600 dark:text-yellow-400">
                결정사항
              </span>
            </div>
          )}

          <div
            className={`rounded-2xl px-3 py-2 text-sm ${
              isOwn
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted'
            } ${message.is_pinned ? 'ring-2 ring-yellow-400/50' : ''}`}
          >
            <p className="whitespace-pre-wrap break-words leading-relaxed">
              {contentParts.map((part, i) =>
                part.isMention ? (
                  <span key={i} className={`font-medium ${isOwn ? 'text-blue-200' : 'text-blue-600 dark:text-blue-400'}`}>
                    {part.text}
                  </span>
                ) : (
                  <span key={i}>{part.text}</span>
                ),
              )}
            </p>

            {message.attachments.length > 0 && (
              <div className="mt-2 space-y-1">
                {message.attachments.map((file) => (
                  <div
                    key={file.id}
                    className={`flex items-center gap-2 rounded-lg p-2 ${
                      isOwn ? 'bg-primary-foreground/10' : 'bg-background/60'
                    }`}
                  >
                    <FileIcon className="h-4 w-4 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium">{file.file_name}</p>
                      <p className="text-[10px] opacity-70">{formatFileSize(file.file_size)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {isHovered && (
            <div className={`absolute top-0 ${isOwn ? '-left-8' : '-right-8'} flex`}>
              <Button
                variant="ghost"
                size="icon-xs"
                className="h-6 w-6 opacity-60 hover:opacity-100"
                onClick={handlePin}
              >
                <Pin className={`h-3 w-3 ${message.is_pinned ? 'fill-yellow-400 text-yellow-400' : ''}`} />
              </Button>
            </div>
          )}
        </div>

        {isOwn && (
          <span className="mt-0.5 text-[10px] text-muted-foreground">
            {formatMessageTime(message.created_at)}
          </span>
        )}

        {message.read_by.length > 0 && (
          <div className="mt-0.5 flex -space-x-1">
            {message.read_by.slice(0, 3).map((receipt) => (
              <div
                key={receipt.profile_id}
                className="h-3.5 w-3.5 rounded-full bg-muted ring-1 ring-background"
                title={`읽음`}
              >
                <span className="flex h-full w-full items-center justify-center text-[7px] text-muted-foreground">
                  ✓
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
