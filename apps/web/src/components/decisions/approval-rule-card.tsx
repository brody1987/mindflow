'use client';

import { Pencil, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import type { ApprovalRule } from '@flowmind/shared';

interface ApprovalRuleCardProps {
  rule: ApprovalRule;
  onToggle: (id: string, active: boolean) => void;
  onEdit: (rule: ApprovalRule) => void;
  onDelete: (id: string) => void;
}

function formatCondition(condition: ApprovalRule['condition']): string {
  const opMap: Record<string, string> = {
    eq: '=',
    neq: '≠',
    gt: '>',
    gte: '≥',
    lt: '<',
    lte: '≤',
    in: '∈',
    contains: '포함',
  };

  const fieldMap: Record<string, string> = {
    amount: '금액',
    priority: '우선순위',
    requester_role: '요청자 직급',
    team: '팀',
  };

  const field = fieldMap[condition.field] ?? condition.field;
  const op = opMap[condition.op] ?? condition.op;
  const value = Array.isArray(condition.value)
    ? condition.value.join(', ')
    : typeof condition.value === 'number'
      ? new Intl.NumberFormat('ko-KR').format(condition.value) + '원'
      : String(condition.value);

  return `${field} ${op} ${value}`;
}

function formatAction(action: string): string {
  switch (action) {
    case 'auto_approve':
      return '자동 승인';
    case 'skip_step':
      return '단계 건너뛰기';
    case 'escalate':
      return '에스컬레이션';
    default:
      return action;
  }
}

export function ApprovalRuleCard({ rule, onToggle, onEdit, onDelete }: ApprovalRuleCardProps) {
  return (
    <Card className="py-0">
      <CardContent className="flex items-center gap-4 p-4">
        <Switch
          checked={rule.is_active}
          onCheckedChange={(checked) => onToggle(rule.id, checked)}
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-medium">{rule.name}</h4>
            <Badge variant="secondary" className="text-[10px]">
              {formatAction(rule.action)}
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            조건: {formatCondition(rule.condition)}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => onEdit(rule)}
          >
            <Pencil className="h-3 w-3" />
          </Button>
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => onDelete(rule.id)}
          >
            <Trash2 className="h-3 w-3 text-destructive" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
