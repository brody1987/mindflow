'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Search,
  GitBranch,
  Calendar,
  Zap,
  Clock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useFlowStore } from '@/stores/flow-store';
import type { FlowStatus } from '@flowmind/shared';

const STATUS_CONFIG: Record<FlowStatus, { label: string; variant: 'default' | 'secondary' | 'outline' | 'destructive' }> = {
  draft: { label: '초안', variant: 'outline' },
  active: { label: '진행중', variant: 'default' },
  paused: { label: '일시정지', variant: 'secondary' },
  completed: { label: '완료', variant: 'default' },
  archived: { label: '보관됨', variant: 'outline' },
};

const STATUS_FILTERS: { value: string; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'active', label: '진행중' },
  { value: 'completed', label: '완료' },
  { value: 'paused', label: '일시정지' },
  { value: 'draft', label: '초안' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: '최신순' },
  { value: 'name', label: '이름순' },
];

// Mock stage counts per flow
const FLOW_STAGE_COUNTS: Record<string, { total: number; completed: number }> = {
  'flow-1': { total: 5, completed: 1 },
  'flow-2': { total: 4, completed: 2 },
  'flow-3': { total: 3, completed: 3 },
  'flow-4': { total: 6, completed: 2 },
  'flow-5': { total: 0, completed: 0 },
};

export default function FlowsPage() {
  const router = useRouter();
  const { flows, fetchFlows } = useFlowStore();
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    fetchFlows();
  }, [fetchFlows]);

  const filteredFlows = useMemo(() => {
    let result = flows.filter((f) => !f.is_template);

    if (statusFilter !== 'all') {
      result = result.filter((f) => f.status === statusFilter);
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (f) =>
          f.title.toLowerCase().includes(q) ||
          f.description?.toLowerCase().includes(q),
      );
    }

    if (sortBy === 'name') {
      result = [...result].sort((a, b) => a.title.localeCompare(b.title, 'ko'));
    } else {
      result = [...result].sort(
        (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
      );
    }

    return result;
  }, [flows, statusFilter, searchQuery, sortBy]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">플로우맵</h1>
        <Button onClick={() => router.push('/flows/new')}>
          <Plus className="size-4" />
          새 플로우
        </Button>
      </div>

      {/* Filter bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[140px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_FILTERS.map((f) => (
              <SelectItem key={f.value} value={f.value}>
                {f.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="플로우 검색..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-[120px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Flow cards grid */}
      {filteredFlows.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <GitBranch className="size-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-1">플로우가 없습니다</h3>
          <p className="text-sm text-muted-foreground mb-4">
            새 플로우를 만들어 팀의 프로세스를 시각화하세요
          </p>
          <Button onClick={() => router.push('/flows/new')}>
            <Plus className="size-4" />
            새 플로우 만들기
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredFlows.map((flow) => {
            const stageCounts = FLOW_STAGE_COUNTS[flow.id] ?? { total: 0, completed: 0 };
            const progress =
              stageCounts.total > 0
                ? Math.round((stageCounts.completed / stageCounts.total) * 100)
                : 0;
            const statusCfg = STATUS_CONFIG[flow.status];

            return (
              <Card
                key={flow.id}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => router.push(`/flows/${flow.id}`)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base leading-tight">{flow.title}</CardTitle>
                    <Badge variant={statusCfg.variant} className="shrink-0">
                      {statusCfg.label}
                    </Badge>
                  </div>
                  {flow.description && (
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                      {flow.description}
                    </p>
                  )}
                </CardHeader>
                <CardContent className="space-y-3">
                  {/* Progress bar */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>진행률</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Meta info */}
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <GitBranch className="size-3" />
                        {stageCounts.total}단계
                      </span>
                      {flow.speed_mode === 'express' && (
                        <span className="flex items-center gap-1 text-amber-600">
                          <Zap className="size-3" />
                          급행
                        </span>
                      )}
                    </div>
                    <span className="flex items-center gap-1">
                      <Calendar className="size-3" />
                      {new Date(flow.created_at).toLocaleDateString('ko-KR', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>

                  {/* Assignee avatars (mock) */}
                  <div className="flex items-center -space-x-2">
                    {['김', '이', '박'].slice(0, 3).map((name, i) => (
                      <div
                        key={i}
                        className="w-6 h-6 rounded-full bg-primary/10 border-2 border-background flex items-center justify-center text-[10px] font-medium text-primary"
                      >
                        {name}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
