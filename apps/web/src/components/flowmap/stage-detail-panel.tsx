'use client';

import { useCallback } from 'react';
import { Calendar, User, ShieldCheck, Paperclip, MessageSquare } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useFlowStore } from '@/stores/flow-store';
import type { StageStatus } from '@flowmind/shared';

const STATUS_OPTIONS: { value: StageStatus; label: string }[] = [
  { value: 'pending', label: '대기' },
  { value: 'in_progress', label: '진행중' },
  { value: 'completed', label: '완료' },
  { value: 'blocked', label: '차단됨' },
  { value: 'skipped', label: '건너뜀' },
];

const PRIORITY_OPTIONS = [
  { value: 'low', label: '낮음' },
  { value: 'medium', label: '보통' },
  { value: 'high', label: '높음' },
  { value: 'urgent', label: '긴급' },
];

export function StageDetailPanel() {
  const { selectedNodeId, setSelectedNodeId, stages, updateNode, profiles } = useFlowStore();

  const stage = stages.find((s) => s.id === selectedNodeId);
  const isOpen = !!stage;

  const handleClose = useCallback(() => {
    setSelectedNodeId(null);
  }, [setSelectedNodeId]);

  const handleTitleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!stage) return;
      updateNode(stage.id, { title: e.target.value });
    },
    [stage, updateNode],
  );

  const handleStatusChange = useCallback(
    (value: string) => {
      if (!stage) return;
      updateNode(stage.id, { status: value as StageStatus });
    },
    [stage, updateNode],
  );

  const handleAssigneeChange = useCallback(
    (value: string) => {
      if (!stage) return;
      updateNode(stage.id, { assignee_id: value === 'none' ? null : value });
    },
    [stage, updateNode],
  );

  const handleApproverChange = useCallback(
    (value: string) => {
      if (!stage) return;
      updateNode(stage.id, { approver_id: value === 'none' ? null : value });
    },
    [stage, updateNode],
  );

  const handleDescriptionChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      if (!stage) return;
      updateNode(stage.id, { description: e.target.value });
    },
    [stage, updateNode],
  );

  if (!stage) {
    return (
      <Sheet open={false} onOpenChange={() => {}}>
        <SheetContent />
      </Sheet>
    );
  }

  const dueDate = stage.due_date ? new Date(stage.due_date).toISOString().split('T')[0] : '';

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <SheetContent className="w-[400px] sm:max-w-[400px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>
            <Input
              value={stage.title}
              onChange={handleTitleChange}
              className="text-lg font-semibold border-none px-0 focus-visible:ring-0"
            />
          </SheetTitle>
          <SheetDescription>단계 상세 설정</SheetDescription>
        </SheetHeader>

        <div className="space-y-6 px-4 py-4">
          {/* 1. 담당자 (Assignee) */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-sm font-medium">
              <User className="size-4" />
              담당자
            </Label>
            <Select
              value={stage.assignee_id ?? 'none'}
              onValueChange={handleAssigneeChange}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="담당자 선택" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">미지정</SelectItem>
                {profiles.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.full_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* 2. 산출물 (Deliverables) */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-sm font-medium">
              <Paperclip className="size-4" />
              산출물
            </Label>
            <div className="border rounded-md p-3 bg-muted/50">
              {stage.deliverable ? (
                <div className="flex items-center gap-2 text-sm">
                  <Paperclip className="size-3.5 text-muted-foreground" />
                  <span>{stage.deliverable}</span>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-2">
                  첨부된 산출물이 없습니다
                </p>
              )}
              <Button variant="outline" size="sm" className="w-full mt-2">
                파일 업로드
              </Button>
            </div>
          </div>

          {/* 3. 승인자 (Approver) */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-sm font-medium">
              <ShieldCheck className="size-4" />
              승인자
            </Label>
            <Select
              value={stage.approver_id ?? 'none'}
              onValueChange={handleApproverChange}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="승인자 선택" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">미지정</SelectItem>
                {profiles.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.full_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* 4. 마감일 (Deadline) */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-sm font-medium">
              <Calendar className="size-4" />
              마감일
            </Label>
            <Input
              type="date"
              value={dueDate}
              onChange={(e) => {
                if (!stage) return;
                updateNode(stage.id, {
                  due_date: e.target.value ? new Date(e.target.value).toISOString() : null,
                });
              }}
            />
          </div>

          {/* 5. 소통 채널 (Chat) */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-sm font-medium">
              <MessageSquare className="size-4" />
              소통 채널
            </Label>
            <Button variant="outline" size="sm" className="w-full">
              <MessageSquare className="size-4" />
              대화 스레드 열기
            </Button>
          </div>

          <Separator />

          {/* Status */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">상태</Label>
            <Select value={stage.status} onValueChange={handleStatusChange}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Priority */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">우선순위</Label>
            <Select defaultValue="medium">
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PRIORITY_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">설명</Label>
            <Textarea
              value={stage.description ?? ''}
              onChange={handleDescriptionChange}
              placeholder="단계에 대한 설명을 입력하세요"
              rows={3}
            />
          </div>

          <Separator />

          {/* Activity Log */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">활동 기록</Label>
            <div className="space-y-2 text-xs text-muted-foreground">
              {stage.started_at && (
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-[10px]">
                    시작
                  </Badge>
                  <span>
                    {new Date(stage.started_at).toLocaleDateString('ko-KR')}
                  </span>
                </div>
              )}
              {stage.completed_at && (
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-[10px]">
                    완료
                  </Badge>
                  <span>
                    {new Date(stage.completed_at).toLocaleDateString('ko-KR')}
                  </span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-[10px]">
                  생성
                </Badge>
                <span>
                  {new Date(stage.created_at).toLocaleDateString('ko-KR')}
                </span>
              </div>
            </div>
          </div>
        </div>

        <SheetFooter>
          <Button variant="outline" onClick={handleClose}>
            취소
          </Button>
          <Button onClick={handleClose}>저장</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
