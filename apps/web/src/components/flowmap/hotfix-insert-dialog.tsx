'use client';

import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useFlowStore } from '@/stores/flow-store';

interface HotfixInsertDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function HotfixInsertDialog({ open, onOpenChange }: HotfixInsertDialogProps) {
  const { stages, profiles, addNode } = useFlowStore();
  const [afterStageId, setAfterStageId] = useState('');
  const [title, setTitle] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [dueDate, setDueDate] = useState('');

  const handleInsert = () => {
    const afterStage = stages.find((s) => s.id === afterStageId);
    const x = afterStage ? afterStage.position_x + 150 : 300;
    const y = afterStage ? afterStage.position_y + 80 : 200;

    addNode({
      title: title || '긴급 단계',
      stageType: 'task',
      x,
      y,
    });

    setTitle('');
    setAfterStageId('');
    setAssigneeId('');
    setDueDate('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>긴급 단계 삽입</DialogTitle>
          <DialogDescription>진행 중인 플로우에 새 단계를 삽입합니다.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>삽입 위치 (이 단계 뒤)</Label>
            <Select value={afterStageId} onValueChange={setAfterStageId}>
              <SelectTrigger>
                <SelectValue placeholder="단계 선택" />
              </SelectTrigger>
              <SelectContent>
                {stages.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>단계 이름</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="새 단계 이름"
            />
          </div>

          <div className="space-y-2">
            <Label>담당자</Label>
            <Select value={assigneeId} onValueChange={setAssigneeId}>
              <SelectTrigger>
                <SelectValue placeholder="담당자 선택" />
              </SelectTrigger>
              <SelectContent>
                {profiles.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.full_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>마감일</Label>
            <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>

          <div className="flex items-start gap-2 p-3 bg-amber-50 dark:bg-amber-950/30 rounded-md border border-amber-200 dark:border-amber-900">
            <AlertTriangle className="size-4 text-amber-600 mt-0.5 shrink-0" />
            <p className="text-xs text-amber-700 dark:text-amber-400">
              이후 단계 일정이 자동 재계산됩니다
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            취소
          </Button>
          <Button onClick={handleInsert} disabled={!title}>
            삽입
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
