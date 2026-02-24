'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { Send, Paperclip } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useChatStore } from '@/stores/chat-store';
import type { ThreadParticipant } from '@/stores/chat-store';
import { getInitials } from './utils';

interface MessageInputProps {
  threadId: string;
  compact?: boolean;
}

export function MessageInput({ threadId, compact = false }: MessageInputProps) {
  const { sendMessage, getParticipants } = useChatStore();
  const [content, setContent] = useState('');
  const [showMention, setShowMention] = useState(false);
  const [mentionQuery, setMentionQuery] = useState('');
  const [mentionIndex, setMentionIndex] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const participants = getParticipants();

  const filteredParticipants = participants.filter((p) =>
    p.full_name.toLowerCase().includes(mentionQuery.toLowerCase()),
  );

  const adjustHeight = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    const maxH = compact ? 80 : 150;
    textarea.style.height = `${Math.min(textarea.scrollHeight, maxH)}px`;
  }, [compact]);

  useEffect(() => {
    adjustHeight();
  }, [content, adjustHeight]);

  const handleSend = () => {
    const trimmed = content.trim();
    if (!trimmed) return;

    const mentionRegex = /@[\w가-힣]+/g;
    const mentions: Array<{ type: string; id: string }> = [];
    let match;
    while ((match = mentionRegex.exec(trimmed)) !== null) {
      const name = match[0].slice(1);
      const participant = participants.find((p) => p.full_name === name);
      if (participant) {
        mentions.push({ type: 'profile', id: participant.id });
      }
    }

    sendMessage(threadId, trimmed, mentions);
    setContent('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (showMention) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setMentionIndex((prev) => Math.min(prev + 1, filteredParticipants.length - 1));
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setMentionIndex((prev) => Math.max(prev - 1, 0));
        return;
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        insertMention(filteredParticipants[mentionIndex]);
        return;
      }
      if (e.key === 'Escape') {
        setShowMention(false);
        return;
      }
    }

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setContent(value);

    // Detect @ mention
    const cursorPos = e.target.selectionStart;
    const textBeforeCursor = value.slice(0, cursorPos);
    const atMatch = textBeforeCursor.match(/@([\w가-힣]*)$/);

    if (atMatch) {
      setShowMention(true);
      setMentionQuery(atMatch[1]);
      setMentionIndex(0);
    } else {
      setShowMention(false);
    }
  };

  const insertMention = (participant: ThreadParticipant) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const cursorPos = textarea.selectionStart;
    const textBeforeCursor = content.slice(0, cursorPos);
    const textAfterCursor = content.slice(cursorPos);
    const atIndex = textBeforeCursor.lastIndexOf('@');

    const newContent = textBeforeCursor.slice(0, atIndex) + `@${participant.full_name} ` + textAfterCursor;
    setContent(newContent);
    setShowMention(false);

    // Focus and set cursor position
    setTimeout(() => {
      if (textarea) {
        const newPos = atIndex + participant.full_name.length + 2;
        textarea.focus();
        textarea.setSelectionRange(newPos, newPos);
      }
    }, 0);
  };

  return (
    <div className="relative border-t bg-background p-3">
      {showMention && filteredParticipants.length > 0 && (
        <div className="absolute bottom-full left-3 right-3 mb-1 overflow-hidden rounded-lg border bg-popover shadow-md">
          <div className="max-h-40 overflow-y-auto p-1">
            {filteredParticipants.map((p, index) => (
              <button
                key={p.id}
                className={`flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors ${
                  index === mentionIndex ? 'bg-accent' : 'hover:bg-accent/50'
                }`}
                onMouseDown={(e) => {
                  e.preventDefault();
                  insertMention(p);
                }}
              >
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs">
                  {getInitials(p.full_name)}
                </div>
                <span>{p.full_name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-end gap-2">
        <Button variant="ghost" size="icon-sm" className="shrink-0 text-muted-foreground">
          <Paperclip className="h-4 w-4" />
        </Button>

        <textarea
          ref={textareaRef}
          value={content}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="메시지를 입력하세요..."
          rows={1}
          className="max-h-[150px] min-h-[36px] flex-1 resize-none rounded-lg border bg-muted/50 px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
        />

        <Button
          size="icon-sm"
          className="shrink-0"
          onClick={handleSend}
          disabled={!content.trim()}
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
