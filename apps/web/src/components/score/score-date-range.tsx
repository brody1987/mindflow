'use client';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import { useState } from 'react';
import type { DateRange, DateRangePreset } from '@/stores/score-store';

interface ScoreDateRangeProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
  className?: string;
}

const PRESETS: { label: string; value: DateRangePreset }[] = [
  { label: '이번 주', value: 'this_week' },
  { label: '이번 달', value: 'this_month' },
  { label: '지난 달', value: 'last_month' },
];

function getPresetRange(preset: DateRangePreset): { start: Date; end: Date } {
  const now = new Date();
  switch (preset) {
    case 'this_week': {
      const start = new Date(now);
      start.setDate(now.getDate() - now.getDay());
      start.setHours(0, 0, 0, 0);
      return { start, end: now };
    }
    case 'this_month': {
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      return { start, end: now };
    }
    case 'last_month': {
      const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const end = new Date(now.getFullYear(), now.getMonth(), 0);
      end.setHours(23, 59, 59, 999);
      return { start, end };
    }
    default:
      return { start: now, end: now };
  }
}

export function ScoreDateRange({ value, onChange, className }: ScoreDateRangeProps) {
  const [fromOpen, setFromOpen] = useState(false);
  const [toOpen, setToOpen] = useState(false);

  const handlePresetClick = (preset: DateRangePreset) => {
    const range = getPresetRange(preset);
    onChange({ ...range, preset });
  };

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      {PRESETS.map((preset) => (
        <Button
          key={preset.value}
          variant={value.preset === preset.value ? 'default' : 'outline'}
          size="sm"
          onClick={() => handlePresetClick(preset.value)}
        >
          {preset.label}
        </Button>
      ))}

      <div className="flex items-center gap-1">
        <Popover open={fromOpen} onOpenChange={setFromOpen}>
          <PopoverTrigger asChild>
            <Button
              variant={value.preset === 'custom' ? 'default' : 'outline'}
              size="sm"
              className="gap-1.5"
            >
              <CalendarIcon className="size-3.5" />
              {format(value.start, 'MM/dd', { locale: ko })}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={value.start}
              onSelect={(date) => {
                if (date) {
                  onChange({ start: date, end: value.end, preset: 'custom' });
                  setFromOpen(false);
                }
              }}
            />
          </PopoverContent>
        </Popover>
        <span className="text-sm text-muted-foreground">~</span>
        <Popover open={toOpen} onOpenChange={setToOpen}>
          <PopoverTrigger asChild>
            <Button
              variant={value.preset === 'custom' ? 'default' : 'outline'}
              size="sm"
              className="gap-1.5"
            >
              <CalendarIcon className="size-3.5" />
              {format(value.end, 'MM/dd', { locale: ko })}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={value.end}
              onSelect={(date) => {
                if (date) {
                  onChange({ start: value.start, end: date, preset: 'custom' });
                  setToOpen(false);
                }
              }}
            />
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
