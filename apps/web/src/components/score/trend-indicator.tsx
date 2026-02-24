'use client';

import { cn } from '@/lib/utils';
import { ArrowDownIcon, ArrowUpIcon, MinusIcon } from 'lucide-react';

interface TrendIndicatorProps {
  change: number;
  direction: 'up' | 'down' | 'neutral';
  label?: string;
  invertColors?: boolean; // For metrics where down is good (e.g. response time)
  className?: string;
}

export function TrendIndicator({
  change,
  direction,
  label,
  invertColors = false,
  className,
}: TrendIndicatorProps) {
  const isPositive = invertColors ? direction === 'down' : direction === 'up';
  const isNegative = invertColors ? direction === 'up' : direction === 'down';

  return (
    <div className={cn('flex items-center gap-1 text-xs', className)}>
      {direction === 'up' && (
        <ArrowUpIcon className={cn('size-3', isPositive ? 'text-green-500' : 'text-red-500')} />
      )}
      {direction === 'down' && (
        <ArrowDownIcon className={cn('size-3', isNegative ? 'text-red-500' : 'text-green-500')} />
      )}
      {direction === 'neutral' && (
        <MinusIcon className="size-3 text-muted-foreground" />
      )}
      <span
        className={cn(
          direction === 'neutral' && 'text-muted-foreground',
          isPositive && 'text-green-500',
          isNegative && 'text-red-500',
        )}
      >
        {change > 0 ? '+' : ''}{change}%
      </span>
      {label && (
        <span className="text-muted-foreground">{label}</span>
      )}
    </div>
  );
}
