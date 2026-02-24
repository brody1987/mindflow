'use client';

import { useState } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { useFlowStore } from '@/stores/flow-store';
import type { StageStatus } from '@flowmind/shared';

const STATUS_COLORS: Record<StageStatus, string> = {
  pending: 'bg-gray-400',
  in_progress: 'bg-blue-500',
  completed: 'bg-green-500',
  skipped: 'bg-yellow-500',
  blocked: 'bg-red-500',
};

interface FlowRewindDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function FlowRewindDialog({ open, onOpenChange }: FlowRewindDialogProps) {
  const { stages, updateNode } = useFlowStore();
  const [selectedStageId, setSelectedStageId] = useState<string | null>(null);

  const selectedIndex = stages.findIndex((s) => s.id === selectedStageId);
  const affectedStages = selectedIndex >= 0 ? stages.slice(selectedIndex + 1) : [];

  const handleRewind = () => {
    if (!selectedStageId) return;

    // Reset selected stage to in_progress
    updateNode(selectedStageId, {
      status: 'in_progress',
      completed_at: null,
    });

    // Reset all stages after to pending
    for (const stage of affectedStages) {
      updateNode(stage.id, {
        status: 'pending',
        started_at: null,
        completed_at: null,
      });
    }

    setSelectedStageId(null);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <RotateCcw className="size-5" />
            플로우 되감기
          </DialogTitle>
          <DialogDescription>
            특정 단계로 되돌아갑니다. 해당 단계 이후의 모든 진행 상황이 초기화됩니다.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Label>되돌릴 단계 선택</Label>

          {/* Mini flow diagram */}
          <div className="space-y-2">
            {stages.map((stage, index) => (
              <button
                key={stage.id}
                onClick={() => setSelectedStageId(stage.id)}
                className={cn(
                  'w-full flex items-center gap-3 p-2.5 rounded-md border transition-all text-left',
                  selectedStageId === stage.id
                    ? 'border-primary bg-primary/5 ring-1 ring-primary'
                    : 'border-border hover:bg-muted/50',
                  affectedStages.some((a) => a.id === stage.id) && selectedStageId
                    ? 'opacity-50'
                    : '',
                )}
              >
                <div
                  className={cn(
                    'w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0',
                    STATUS_COLORS[stage.status],
                  )}
                >
                  {index + 1}
                </div>
                <span className="text-sm font-medium truncate">{stage.title}</span>
                {selectedStageId === stage.id && (
                  <span className="ml-auto text-xs text-primary font-medium shrink-0">
                    여기로 되감기
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Affected stages warning */}
          {selectedStageId && affectedStages.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-start gap-2 p-3 bg-amber-50 dark:bg-amber-950/30 rounded-md border border-amber-200 dark:border-amber-900">
                <AlertTriangle className="size-4 text-amber-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
                    선택한 단계 이후의 모든 일정이 재계산됩니다
                  </p>
                  <p className="text-xs text-amber-600 dark:text-amber-500 mt-1">
                    영향받는 단계: {affectedStages.map((s) => s.title).join(', ')}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            취소
          </Button>
          <Button variant="destructive" onClick={handleRewind} disabled={!selectedStageId}>
            되감기 실행
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
