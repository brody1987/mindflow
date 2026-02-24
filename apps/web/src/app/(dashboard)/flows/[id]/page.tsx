'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Play,
  Pause,
  CheckCircle,
  Zap,
  Clock,
  MoreHorizontal,
  PlusCircle,
  UserCog,
  RotateCcw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { FlowCanvas } from '@/components/flowmap/flow-canvas';
import { HotfixInsertDialog } from '@/components/flowmap/hotfix-insert-dialog';
import { DelegateDialog } from '@/components/flowmap/delegate-dialog';
import { FlowRewindDialog } from '@/components/flowmap/flow-rewind-dialog';
import { useFlowStore } from '@/stores/flow-store';
import type { FlowStatus } from '@flowmind/shared';

const STATUS_LABELS: Record<FlowStatus, string> = {
  draft: '초안',
  active: '진행중',
  paused: '일시정지',
  completed: '완료',
  archived: '보관됨',
};

const STATUS_BADGE_VARIANT: Record<FlowStatus, 'default' | 'secondary' | 'outline' | 'destructive'> = {
  draft: 'outline',
  active: 'default',
  paused: 'secondary',
  completed: 'default',
  archived: 'outline',
};

export default function FlowDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { currentFlow, fetchFlow, updateFlow, selectedNodeId } = useFlowStore();

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editTitle, setEditTitle] = useState('');

  // Dialog states
  const [hotfixOpen, setHotfixOpen] = useState(false);
  const [delegateOpen, setDelegateOpen] = useState(false);
  const [rewindOpen, setRewindOpen] = useState(false);

  useEffect(() => {
    fetchFlow(id);
  }, [id, fetchFlow]);

  useEffect(() => {
    if (currentFlow) {
      setEditTitle(currentFlow.title);
    }
  }, [currentFlow]);

  const handleTitleSave = () => {
    if (currentFlow && editTitle.trim()) {
      updateFlow(currentFlow.id, { title: editTitle.trim() });
    }
    setIsEditingTitle(false);
  };

  const handleStatusAction = (newStatus: FlowStatus) => {
    if (currentFlow) {
      updateFlow(currentFlow.id, { status: newStatus });
    }
  };

  if (!currentFlow) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-80px)]">
        <p className="text-muted-foreground">플로우를 불러오는 중...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-80px)]">
      {/* Top bar */}
      <div className="flex items-center gap-3 px-4 py-3 border-b bg-background shrink-0">
        <Button variant="ghost" size="icon-sm" onClick={() => router.push('/flows')}>
          <ArrowLeft className="size-4" />
        </Button>

        {/* Editable title */}
        {isEditingTitle ? (
          <Input
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={handleTitleSave}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleTitleSave();
              if (e.key === 'Escape') {
                setEditTitle(currentFlow.title);
                setIsEditingTitle(false);
              }
            }}
            className="max-w-xs h-8 text-base font-semibold"
            autoFocus
          />
        ) : (
          <button
            onClick={() => setIsEditingTitle(true)}
            className="text-base font-semibold hover:text-primary transition-colors"
          >
            {currentFlow.title}
          </button>
        )}

        {/* Status badge */}
        <Badge variant={STATUS_BADGE_VARIANT[currentFlow.status]}>
          {STATUS_LABELS[currentFlow.status]}
        </Badge>

        {/* Speed mode badge */}
        {currentFlow.speed_mode === 'express' ? (
          <Badge variant="outline" className="text-amber-600 border-amber-300">
            <Zap className="size-3 mr-1" />
            급행
          </Badge>
        ) : (
          <Badge variant="outline" className="text-muted-foreground">
            <Clock className="size-3 mr-1" />
            완행
          </Badge>
        )}

        <div className="flex-1" />

        {/* Action buttons */}
        {currentFlow.status === 'draft' && (
          <Button size="sm" onClick={() => handleStatusAction('active')}>
            <Play className="size-4" />
            시작
          </Button>
        )}
        {currentFlow.status === 'active' && (
          <>
            <Button size="sm" variant="outline" onClick={() => handleStatusAction('paused')}>
              <Pause className="size-4" />
              일시정지
            </Button>
            <Button size="sm" onClick={() => handleStatusAction('completed')}>
              <CheckCircle className="size-4" />
              완료
            </Button>
          </>
        )}
        {currentFlow.status === 'paused' && (
          <Button size="sm" onClick={() => handleStatusAction('active')}>
            <Play className="size-4" />
            재개
          </Button>
        )}

        {/* More actions */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm">
              <MoreHorizontal className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setHotfixOpen(true)}>
              <PlusCircle className="size-4" />
              긴급 단계 삽입
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setDelegateOpen(true)}
              disabled={!selectedNodeId}
            >
              <UserCog className="size-4" />
              업무 위임
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setRewindOpen(true)}>
              <RotateCcw className="size-4" />
              플로우 되감기
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Canvas area */}
      <div className="flex-1 overflow-hidden">
        <FlowCanvas />
      </div>

      {/* Dialogs */}
      <HotfixInsertDialog open={hotfixOpen} onOpenChange={setHotfixOpen} />
      <DelegateDialog
        open={delegateOpen}
        onOpenChange={setDelegateOpen}
        stageId={selectedNodeId}
      />
      <FlowRewindDialog open={rewindOpen} onOpenChange={setRewindOpen} />
    </div>
  );
}
