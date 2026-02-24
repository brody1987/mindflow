'use client';

import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';

interface CircularProgressProps {
  value: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: { width: 48, stroke: 4, fontSize: 'text-xs' },
  md: { width: 72, stroke: 5, fontSize: 'text-base' },
  lg: { width: 96, stroke: 6, fontSize: 'text-lg' },
} as const;

function getColorClass(value: number): string {
  if (value < 50) return 'text-red-500';
  if (value < 80) return 'text-yellow-500';
  return 'text-green-500';
}

export function CircularProgress({
  value,
  size = 'md',
  className,
}: CircularProgressProps) {
  const [animatedValue, setAnimatedValue] = useState(0);
  const config = SIZE_MAP[size];
  const radius = (config.width - config.stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedValue / 100) * circumference;

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedValue(value), 50);
    return () => clearTimeout(timer);
  }, [value]);

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)}>
      <svg
        width={config.width}
        height={config.width}
        className="-rotate-90"
      >
        <circle
          cx={config.width / 2}
          cy={config.width / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={config.stroke}
          className="text-muted/30"
        />
        <circle
          cx={config.width / 2}
          cy={config.width / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={config.stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={cn(getColorClass(value), 'transition-[stroke-dashoffset] duration-700 ease-out')}
        />
      </svg>
      <span
        className={cn(
          'absolute font-semibold',
          config.fontSize,
          getColorClass(value),
        )}
      >
        {Math.round(value)}%
      </span>
    </div>
  );
}
