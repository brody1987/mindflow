'use client';

import { AlertTriangle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { Escalation } from '@flowmind/shared';

interface EscalationBadgeProps {
  escalation: Escalation | null;
  deadline: string | null;
}

function getTimeRemaining(deadline: string): { text: string; isOverdue: boolean; isUrgent: boolean } {
  const now = Date.now();
  const end = new Date(deadline).getTime();
  const diff = end - now;

  if (diff < 0) {
    return { text: '기한 초과', isOverdue: true, isUrgent: true };
  }

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  if (hours < 1) {
    return { text: `${minutes}분 남음`, isOverdue: false, isUrgent: true };
  }
  if (hours < 6) {
    return { text: `${hours}시간 남음`, isOverdue: false, isUrgent: true };
  }
  if (hours < 24) {
    return { text: `${hours}시간 남음`, isOverdue: false, isUrgent: false };
  }
  const days = Math.floor(hours / 24);
  return { text: `${days}일 남음`, isOverdue: false, isUrgent: false };
}

export function EscalationBadge({ escalation, deadline }: EscalationBadgeProps) {
  if (!deadline && !escalation) return null;

  if (escalation) {
    const tooltipText = escalation.timeout_hours
      ? `${escalation.timeout_hours}시간 후 상위 결재자에게 자동 이관`
      : '자동 이관 예정';

    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge variant="destructive" className="gap-1">
            <AlertTriangle className="h-3 w-3" />
            에스컬레이션
          </Badge>
        </TooltipTrigger>
        <TooltipContent>{tooltipText}</TooltipContent>
      </Tooltip>
    );
  }

  if (deadline) {
    const remaining = getTimeRemaining(deadline);

    if (remaining.isOverdue) {
      return (
        <Badge variant="destructive" className="gap-1">
          <AlertTriangle className="h-3 w-3" />
          {remaining.text}
        </Badge>
      );
    }

    if (remaining.isUrgent) {
      return (
        <Badge className="gap-1 border-amber-200 bg-amber-50 text-amber-700">
          <AlertTriangle className="h-3 w-3" />
          {remaining.text}
        </Badge>
      );
    }

    return (
      <span className="text-xs text-muted-foreground">{remaining.text}</span>
    );
  }

  return null;
}
