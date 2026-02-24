'use client';

import { Clock, CheckCircle2, Timer, TrendingUp } from 'lucide-react';
import type { ApprovalStats } from '@/stores/decision-store';

interface ApprovalStatsBarProps {
  stats: ApprovalStats;
}

function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes}분`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}시간 ${m}분` : `${h}시간`;
}

export function ApprovalStatsBar({ stats }: ApprovalStatsBarProps) {
  const items = [
    {
      label: '대기 중',
      value: `${stats.pending}건`,
      icon: Clock,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
    },
    {
      label: '오늘 처리',
      value: `${stats.todayProcessed}건`,
      icon: CheckCircle2,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
    },
    {
      label: '평균 처리 시간',
      value: formatMinutes(stats.avgTimeMinutes),
      icon: Timer,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      label: '이번 주 처리율',
      value: `${stats.weeklyRate}%`,
      icon: TrendingUp,
      color: 'text-violet-600',
      bg: 'bg-violet-50',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="flex items-center gap-3 rounded-lg border bg-card p-3"
        >
          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${item.bg}`}>
            <item.icon className={`h-4 w-4 ${item.color}`} />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">{item.label}</p>
            <p className="text-sm font-semibold">{item.value}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
