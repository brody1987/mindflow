'use client';

import { cn } from '@/lib/utils';
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from 'recharts';
import type { RadarDataPoint } from '@/stores/score-store';

interface ContributionRadarProps {
  data: RadarDataPoint[];
  className?: string;
}

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ value: number; name: string; color: string }>;
}) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border bg-background p-3 shadow-md">
      {payload.map((entry) => (
        <p key={entry.name} className="text-sm" style={{ color: entry.color }}>
          {entry.name === 'myScore' ? '내 점수' : '팀 평균'}: {entry.value}
        </p>
      ))}
    </div>
  );
}

export function ContributionRadar({ data, className }: ContributionRadarProps) {
  return (
    <div className={cn('w-full h-[350px]', className)}>
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data} cx="50%" cy="50%" outerRadius="70%">
          <PolarGrid className="stroke-muted/50" />
          <PolarAngleAxis
            dataKey="axis"
            tick={{ fontSize: 12 }}
            className="text-muted-foreground"
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 100]}
            tick={{ fontSize: 10 }}
            className="text-muted-foreground"
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            formatter={(value) =>
              value === 'myScore' ? '내 점수' : '팀 평균'
            }
          />
          <Radar
            name="myScore"
            dataKey="myScore"
            stroke="hsl(var(--chart-1, 220 70% 50%))"
            fill="hsl(var(--chart-1, 220 70% 50%))"
            fillOpacity={0.3}
          />
          <Radar
            name="teamAvg"
            dataKey="teamAvg"
            stroke="hsl(var(--chart-2, 160 60% 45%))"
            fill="hsl(var(--chart-2, 160 60% 45%))"
            fillOpacity={0.15}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
