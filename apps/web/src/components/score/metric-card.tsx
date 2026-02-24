'use client';

import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { CircularProgress } from './circular-progress';
import { TrendIndicator } from './trend-indicator';
import type { TrendData } from '@/stores/score-store';

interface MetricCardProps {
  label: string;
  value: number | string;
  unit?: string;
  trend: TrendData;
  showCircle?: boolean;
  invertTrend?: boolean;
  className?: string;
}

export function MetricCard({
  label,
  value,
  unit,
  trend,
  showCircle = false,
  invertTrend = false,
  className,
}: MetricCardProps) {
  return (
    <Card className={cn('py-4', className)}>
      <CardContent className="flex items-center gap-4">
        {showCircle && typeof value === 'number' ? (
          <CircularProgress value={value} size="md" />
        ) : (
          <div className="flex flex-col">
            <span className="text-2xl font-bold">
              {value}
              {unit && <span className="text-sm font-normal text-muted-foreground ml-0.5">{unit}</span>}
            </span>
          </div>
        )}
        <div className="flex flex-col gap-1 min-w-0">
          <span className="text-sm text-muted-foreground truncate">{label}</span>
          {!showCircle && typeof value === 'number' && (
            <span className="text-2xl font-bold">
              {value}
              {unit && <span className="text-sm font-normal text-muted-foreground ml-0.5">{unit}</span>}
            </span>
          )}
          <TrendIndicator
            change={trend.change}
            direction={trend.direction}
            label={trend.label}
            invertColors={invertTrend}
          />
        </div>
      </CardContent>
    </Card>
  );
}
