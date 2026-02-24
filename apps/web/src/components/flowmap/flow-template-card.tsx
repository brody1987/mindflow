'use client';

import { GitBranch } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Flow } from '@flowmind/shared';

interface FlowTemplateCardProps {
  template: Flow;
  stageCount: number;
  onSelect: (template: Flow) => void;
  isSelected?: boolean;
}

export function FlowTemplateCard({
  template,
  stageCount,
  onSelect,
  isSelected,
}: FlowTemplateCardProps) {
  return (
    <Card
      className={`cursor-pointer transition-all hover:shadow-md ${
        isSelected ? 'ring-2 ring-primary' : ''
      }`}
      onClick={() => onSelect(template)}
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm">{template.title}</CardTitle>
          <Badge variant="secondary" className="text-[10px]">
            <GitBranch className="size-3 mr-1" />
            {stageCount}단계
          </Badge>
        </div>
        <CardDescription className="text-xs line-clamp-2">
          {template.description}
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        {/* Mini flow preview */}
        <div className="flex items-center gap-1 py-2">
          {Array.from({ length: Math.min(stageCount, 5) }).map((_, i) => (
            <div key={i} className="flex items-center">
              <div className="w-6 h-6 rounded-full bg-muted border flex items-center justify-center text-[10px] font-medium text-muted-foreground">
                {i + 1}
              </div>
              {i < Math.min(stageCount, 5) - 1 && (
                <div className="w-4 h-px bg-border" />
              )}
            </div>
          ))}
          {stageCount > 5 && (
            <span className="text-[10px] text-muted-foreground ml-1">+{stageCount - 5}</span>
          )}
        </div>
        <Button
          variant={isSelected ? 'default' : 'outline'}
          size="sm"
          className="w-full mt-1"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(template);
          }}
        >
          {isSelected ? '선택됨' : '이 템플릿 사용'}
        </Button>
      </CardContent>
    </Card>
  );
}
