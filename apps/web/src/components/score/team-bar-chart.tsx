'use client';

import { cn } from '@/lib/utils';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { TeamMemberMetrics } from '@/stores/score-store';

interface TeamBarChartProps {
  data: TeamMemberMetrics[];
  isAnonymized: boolean;
  className?: string;
}

const TIER_COLORS: Record<TeamMemberMetrics['tier'], string> = {
  excellent: '#22c55e',
  good: '#3b82f6',
  average: '#eab308',
  poor: '#ef4444',
};

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: { displayName: string; completionRate: number; tier: string } }>;
}) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;

  return (
    <div className="rounded-lg border bg-background p-3 shadow-md">
      <p className="text-sm font-medium">{item.displayName}</p>
      <p className="text-sm text-muted-foreground">완료율: {item.completionRate}%</p>
    </div>
  );
}

export function TeamBarChart({ data, isAnonymized, className }: TeamBarChartProps) {
  const chartData = data.map((member, idx) => ({
    ...member,
    displayName: isAnonymized ? `멤버 ${String.fromCharCode(65 + idx)}` : member.name,
  }));

  return (
    <div className={cn('w-full h-[300px]', className)}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted/50" />
          <XAxis
            dataKey="displayName"
            tick={{ fontSize: 11 }}
            className="text-muted-foreground"
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fontSize: 12 }}
            className="text-muted-foreground"
            tickFormatter={(v) => `${v}%`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="completionRate" radius={[4, 4, 0, 0]}>
            {chartData.map((entry, index) => (
              <Cell key={index} fill={TIER_COLORS[entry.tier]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
