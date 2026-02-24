'use client';

import { useState } from 'react';
import { ArrowRight, Info } from 'lucide-react';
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
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useFlowStore } from '@/stores/flow-store';

interface DelegateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  stageId: string | null;
}

export function DelegateDialog({ open, onOpenChange, stageId }: DelegateDialogProps) {
  const { stages, profiles, updateNode } = useFlowStore();
  const [newAssigneeId, setNewAssigneeId] = useState('');
  const [reason, setReason] = useState('');

  const stage = stages.find((s) => s.id === stageId);
  const currentAssignee = profiles.find((p) => p.id === stage?.assignee_id);

  const handleDelegate = () => {
    if (!stageId || !newAssigneeId) return;
    updateNode(stageId, { assignee_id: newAssigneeId });
    setNewAssigneeId('');
    setReason('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>업무 위임</DialogTitle>
          <DialogDescription>
            {stage?.title ? `"${stage.title}" 단계를 다른 담당자에게 위임합니다.` : '업무를 위임합니다.'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Current assignee */}
          <div className="space-y-2">
            <Label>현재 담당자</Label>
            <div className="flex items-center gap-3 p-3 bg-muted rounded-md">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium text-primary">
                {currentAssignee?.full_name.charAt(0) ?? '?'}
              </div>
              <span className="text-sm font-medium">
                {currentAssignee?.full_name ?? '미지정'}
              </span>
              <ArrowRight className="size-4 text-muted-foreground mx-2" />
              <span className="text-sm text-muted-foreground">새 담당자</span>
            </div>
          </div>

          {/* New assignee */}
          <div className="space-y-2">
            <Label>새 담당자</Label>
            <Select value={newAssigneeId} onValueChange={setNewAssigneeId}>
              <SelectTrigger>
                <SelectValue placeholder="담당자 선택" />
              </SelectTrigger>
              <SelectContent>
                {profiles
                  .filter((p) => p.id !== stage?.assignee_id)
                  .map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.full_name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          {/* Reason */}
          <div className="space-y-2">
            <Label>위임 사유</Label>
            <Textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="위임 사유를 입력하세요"
              rows={3}
            />
          </div>

          <div className="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-950/30 rounded-md border border-blue-200 dark:border-blue-900">
            <Info className="size-4 text-blue-600 mt-0.5 shrink-0" />
            <p className="text-xs text-blue-700 dark:text-blue-400">
              맥락과 진행 상황이 함께 이동합니다
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            취소
          </Button>
          <Button onClick={handleDelegate} disabled={!newAssigneeId}>
            위임
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
