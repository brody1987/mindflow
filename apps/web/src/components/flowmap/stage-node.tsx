'use client';

import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { User, ShieldCheck, MessageSquare, Paperclip, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import type { StageNodeData } from '@/stores/flow-store';
import type { StageStatus } from '@flowmind/shared';

const STATUS_CONFIG: Record<StageStatus, { color: string; label: string }> = {
  pending: { color: 'bg-gray-400', label: '대기' },
  in_progress: { color: 'bg-blue-500', label: '진행중' },
  completed: { color: 'bg-green-500', label: '완료' },
  skipped: { color: 'bg-yellow-500', label: '건너뜀' },
  blocked: { color: 'bg-red-500', label: '차단됨' },
};

function StageNodeComponent({ data, selected }: NodeProps) {
  const nodeData = data as unknown as StageNodeData;
  const { stage, stageNumber, assigneeName, hasApprover, hasChatActivity, deliverableCount } =
    nodeData;
  const statusConfig = STATUS_CONFIG[stage.status];

  const dueDate = stage.due_date
    ? new Date(stage.due_date).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })
    : null;

  return (
    <>
      <Handle type="target" position={Position.Left} className="!w-3 !h-3 !bg-muted-foreground" />
      <div
        className={cn(
          'bg-card border rounded-lg shadow-sm w-[220px] transition-all',
          selected && 'ring-2 ring-primary ring-offset-2',
        )}
      >
        {/* Header */}
        <div className="flex items-center gap-2 px-3 py-2 border-b">
          <div
            className={cn(
              'flex items-center justify-center w-6 h-6 rounded-full text-white text-xs font-bold',
              statusConfig.color,
            )}
          >
            {stageNumber}
          </div>
          <span className="text-sm font-medium truncate flex-1">{stage.title}</span>
        </div>

        {/* Body */}
        <div className="px-3 py-2 space-y-2">
          {/* Assignee */}
          {assigneeName && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <User className="size-3" />
              <span className="truncate">{assigneeName}</span>
            </div>
          )}

          {/* Due Date */}
          {dueDate && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Clock className="size-3" />
              <span>{dueDate}</span>
            </div>
          )}

          {/* Footer icons */}
          <div className="flex items-center justify-between pt-1">
            <Badge
              variant={
                stage.status === 'completed'
                  ? 'default'
                  : stage.status === 'in_progress'
                    ? 'secondary'
                    : 'outline'
              }
              className="text-[10px] px-1.5 py-0"
            >
              {statusConfig.label}
            </Badge>
            <div className="flex items-center gap-1.5">
              {deliverableCount > 0 && (
                <div className="flex items-center gap-0.5 text-xs text-muted-foreground">
                  <Paperclip className="size-3" />
                  <span>{deliverableCount}</span>
                </div>
              )}
              {hasApprover && <ShieldCheck className="size-3 text-amber-500" />}
              {hasChatActivity && <MessageSquare className="size-3 text-blue-500" />}
            </div>
          </div>
        </div>
      </div>
      <Handle type="source" position={Position.Right} className="!w-3 !h-3 !bg-muted-foreground" />
    </>
  );
}

export const StageNode = memo(StageNodeComponent);
