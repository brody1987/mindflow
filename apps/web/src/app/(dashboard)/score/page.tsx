'use client';

import { useEffect, useMemo, useState } from 'react';
import { useScoreStore } from '@/stores/score-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { MetricCard } from '@/components/score/metric-card';
import { PerformanceLineChart } from '@/components/score/performance-line-chart';
import { ContributionRadar } from '@/components/score/contribution-radar';
import { ScoreDateRange } from '@/components/score/score-date-range';
import {
  ChevronUpIcon,
  ChevronDownIcon,
} from 'lucide-react';

const STATUS_LABELS: Record<string, string> = {
  done: '완료',
  in_progress: '진행 중',
  todo: '대기',
  in_review: '검토 중',
  cancelled: '취소',
};

const STATUS_VARIANTS: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  done: 'default',
  in_progress: 'secondary',
  todo: 'outline',
  in_review: 'secondary',
  cancelled: 'destructive',
};

type SortField = 'title' | 'flowName' | 'status' | 'completedAt' | 'wasOnTime';
type SortDir = 'asc' | 'desc';

const PAGE_SIZE = 5;

export default function ScorePage() {
  const {
    personalMetrics,
    performanceTrend,
    radarData,
    recentTasks,
    dateRange,
    isLoadingPersonal,
    fetchPersonalMetrics,
    setDateRange,
  } = useScoreStore();

  const [sortField, setSortField] = useState<SortField>('completedAt');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [page, setPage] = useState(0);

  useEffect(() => {
    fetchPersonalMetrics();
  }, [fetchPersonalMetrics]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const sortedTasks = useMemo(() => {
    const tasks = [...recentTasks];
    tasks.sort((a, b) => {
      const aVal = a[sortField] ?? '';
      const bVal = b[sortField] ?? '';
      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return tasks;
  }, [recentTasks, sortField, sortDir]);

  const pagedTasks = sortedTasks.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const totalPages = Math.ceil(sortedTasks.length / PAGE_SIZE);

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    return sortDir === 'asc' ? (
      <ChevronUpIcon className="inline size-3.5" />
    ) : (
      <ChevronDownIcon className="inline size-3.5" />
    );
  };

  if (isLoadingPersonal || !personalMetrics) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">로딩 중...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold">내 성과</h1>
        <ScoreDateRange value={dateRange} onChange={setDateRange} />
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <MetricCard
          label="태스크 완료율"
          value={personalMetrics.taskCompletionRate.value}
          showCircle
          trend={personalMetrics.taskCompletionRate}
        />
        <MetricCard
          label="마감 준수율"
          value={personalMetrics.deadlineAdherence.value}
          showCircle
          trend={personalMetrics.deadlineAdherence}
        />
        <MetricCard
          label="평균 응답 시간"
          value={personalMetrics.avgResponseTime.value}
          unit="시간"
          trend={personalMetrics.avgResponseTime}
          invertTrend
        />
        <MetricCard
          label="프로세스 기여도"
          value={personalMetrics.processContribution.value}
          unit="점"
          trend={personalMetrics.processContribution}
        />
        <MetricCard
          label="변수 처리 횟수"
          value={personalMetrics.exceptionHandling.value}
          unit="건"
          trend={personalMetrics.exceptionHandling}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>성과 추이</CardTitle>
          </CardHeader>
          <CardContent>
            <PerformanceLineChart data={performanceTrend} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>기여도 레이더</CardTitle>
          </CardHeader>
          <CardContent>
            <ContributionRadar data={radarData} />
          </CardContent>
        </Card>
      </div>

      {/* Recent Tasks Table */}
      <Card>
        <CardHeader>
          <CardTitle>최근 태스크</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead
                  className="cursor-pointer select-none"
                  onClick={() => handleSort('title')}
                >
                  태스크명 <SortIcon field="title" />
                </TableHead>
                <TableHead
                  className="cursor-pointer select-none"
                  onClick={() => handleSort('flowName')}
                >
                  플로우 <SortIcon field="flowName" />
                </TableHead>
                <TableHead
                  className="cursor-pointer select-none"
                  onClick={() => handleSort('status')}
                >
                  상태 <SortIcon field="status" />
                </TableHead>
                <TableHead
                  className="cursor-pointer select-none"
                  onClick={() => handleSort('completedAt')}
                >
                  완료일 <SortIcon field="completedAt" />
                </TableHead>
                <TableHead
                  className="cursor-pointer select-none"
                  onClick={() => handleSort('wasOnTime')}
                >
                  마감 준수 <SortIcon field="wasOnTime" />
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pagedTasks.map((task) => (
                <TableRow key={task.id}>
                  <TableCell className="font-medium">{task.title}</TableCell>
                  <TableCell className="text-muted-foreground">{task.flowName}</TableCell>
                  <TableCell>
                    <Badge variant={STATUS_VARIANTS[task.status] ?? 'outline'}>
                      {STATUS_LABELS[task.status] ?? task.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {task.completedAt ?? '-'}
                  </TableCell>
                  <TableCell>
                    {task.wasOnTime === null ? (
                      <span className="text-muted-foreground">-</span>
                    ) : task.wasOnTime ? (
                      <Badge variant="default" className="bg-green-500/90 hover:bg-green-500">준수</Badge>
                    ) : (
                      <Badge variant="destructive">지연</Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {totalPages > 1 && (
            <div className="flex items-center justify-end gap-2 pt-4">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 0}
                onClick={() => setPage((p) => p - 1)}
              >
                이전
              </Button>
              <span className="text-sm text-muted-foreground">
                {page + 1} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages - 1}
                onClick={() => setPage((p) => p + 1)}
              >
                다음
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
