'use client';

import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { DecisionTimelineEntry } from '@/stores/decision-store';

interface DecisionTimelineProps {
  entries: DecisionTimelineEntry[];
}

function getTypeColor(type: DecisionTimelineEntry['type']): string {
  switch (type) {
    case 'approve':
      return 'bg-emerald-500';
    case 'reject':
      return 'bg-red-500';
    case 'submit':
      return 'bg-blue-500';
    case 'hold':
      return 'bg-amber-500';
    case 'escalate':
      return 'bg-orange-500';
    case 'system':
      return 'bg-gray-400';
    case 'comment':
      return 'bg-gray-500';
    default:
      return 'bg-gray-400';
  }
}

function getInitials(name: string): string {
  return name.slice(0, 2);
}

export function DecisionTimeline({ entries }: DecisionTimelineProps) {
  if (entries.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        아직 기록이 없습니다.
      </p>
    );
  }

  return (
    <div className="relative space-y-0">
      {/* Vertical line */}
      <div className="absolute left-4 top-2 bottom-2 w-px bg-border" />

      {entries.map((entry) => (
        <div key={entry.id} className="relative flex gap-4 pb-6 last:pb-0">
          {/* Dot */}
          <div className="relative z-10 mt-1.5">
            <div className={cn('h-2.5 w-2.5 rounded-full ring-4 ring-background', getTypeColor(entry.type))}
              style={{ marginLeft: '11px' }}
            />
          </div>

          {/* Content */}
          <div className="flex-1 pt-0">
            <div className="flex items-start gap-2">
              {entry.actor && (
                <Avatar className="h-6 w-6 shrink-0">
                  <AvatarImage src={entry.actor.avatar_url ?? undefined} />
                  <AvatarFallback className="text-[9px]">
                    {getInitials(entry.actor.full_name)}
                  </AvatarFallback>
                </Avatar>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm">
                  {entry.actor && (
                    <span className="font-medium">{entry.actor.full_name}</span>
                  )}
                  {entry.actor ? ' · ' : ''}
                  <span className={cn(
                    entry.type === 'system' && 'italic text-muted-foreground',
                  )}>
                    {entry.message}
                  </span>
                </p>
                {entry.comment && (
                  <p className="mt-1 rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
                    &quot;{entry.comment}&quot;
                  </p>
                )}
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {format(new Date(entry.created_at), 'M월 d일 HH:mm', { locale: ko })}
                </p>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
