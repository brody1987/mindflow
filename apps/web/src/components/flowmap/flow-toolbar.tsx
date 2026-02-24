'use client';

import {
  Plus,
  GitFork,
  Merge,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Maximize,
  Save,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useFlowStore } from '@/stores/flow-store';

interface FlowToolbarProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitView: () => void;
}

export function FlowToolbar({ onZoomIn, onZoomOut, onFitView }: FlowToolbarProps) {
  const { stages, addNode } = useFlowStore();

  const completedCount = stages.filter((s) => s.status === 'completed').length;
  const totalCount = stages.length;
  const completionPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleAddStage = () => {
    addNode({
      title: '새 단계',
      stageType: 'task',
      x: 200 + Math.random() * 200,
      y: 150 + Math.random() * 100,
    });
  };

  const handleAddFork = () => {
    addNode({
      title: '분기',
      stageType: 'fork',
      x: 200 + Math.random() * 200,
      y: 150 + Math.random() * 100,
    });
  };

  const handleAddJoin = () => {
    addNode({
      title: '합류',
      stageType: 'join',
      x: 200 + Math.random() * 200,
      y: 150 + Math.random() * 100,
    });
  };

  return (
    <div className="flex items-center gap-1 px-3 py-2 border-b bg-background">
      <Button variant="outline" size="sm" onClick={handleAddStage}>
        <Plus className="size-4" />
        단계 추가
      </Button>
      <Button variant="outline" size="sm" onClick={handleAddFork}>
        <GitFork className="size-4" />
        분기
      </Button>
      <Button variant="outline" size="sm" onClick={handleAddJoin}>
        <Merge className="size-4" />
        합류
      </Button>

      <Separator orientation="vertical" className="mx-1 h-6" />

      <Button variant="ghost" size="icon-sm" disabled>
        <Undo2 className="size-4" />
      </Button>
      <Button variant="ghost" size="icon-sm" disabled>
        <Redo2 className="size-4" />
      </Button>

      <Separator orientation="vertical" className="mx-1 h-6" />

      <Button variant="ghost" size="icon-sm" onClick={onZoomIn}>
        <ZoomIn className="size-4" />
      </Button>
      <Button variant="ghost" size="icon-sm" onClick={onZoomOut}>
        <ZoomOut className="size-4" />
      </Button>
      <Button variant="ghost" size="icon-sm" onClick={onFitView}>
        <Maximize className="size-4" />
      </Button>

      <div className="flex-1" />

      <span className="text-xs text-muted-foreground mr-2">
        {totalCount}개 단계 · {completionPercent}% 완료
      </span>

      <Button variant="default" size="sm">
        <Save className="size-4" />
        저장
      </Button>
    </div>
  );
}
