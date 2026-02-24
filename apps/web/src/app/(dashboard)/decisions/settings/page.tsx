'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Plus, Clock, Users, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { ApprovalRuleCard } from '@/components/decisions/approval-rule-card';
import { useDecisionStore } from '@/stores/decision-store';
import type { ApprovalRule, ApprovalRuleCondition, ApprovalRuleAction } from '@flowmind/shared';

export default function DecisionSettingsPage() {
  const { approvalRules, fetchRules, createRule, updateRule, deleteRule } =
    useDecisionStore();

  const [ruleDialog, setRuleDialog] = useState(false);
  const [editingRule, setEditingRule] = useState<ApprovalRule | null>(null);

  // Form state
  const [ruleName, setRuleName] = useState('');
  const [condField, setCondField] = useState('amount');
  const [condOp, setCondOp] = useState<ApprovalRuleCondition['op']>('lte');
  const [condValue, setCondValue] = useState('');
  const [action, setAction] = useState<ApprovalRuleAction>('auto_approve');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchRules();
  }, [fetchRules]);

  const resetForm = () => {
    setRuleName('');
    setCondField('amount');
    setCondOp('lte');
    setCondValue('');
    setAction('auto_approve');
    setEditingRule(null);
  };

  const openCreate = () => {
    resetForm();
    setRuleDialog(true);
  };

  const openEdit = (rule: ApprovalRule) => {
    setEditingRule(rule);
    setRuleName(rule.name);
    setCondField(rule.condition.field);
    setCondOp(rule.condition.op);
    setCondValue(String(rule.condition.value));
    setAction(rule.action);
    setRuleDialog(true);
  };

  const handleSave = async () => {
    if (!ruleName.trim()) return;
    setIsSubmitting(true);

    const parsedValue = condField === 'amount' ? Number(condValue) : condValue;

    try {
      if (editingRule) {
        await updateRule(editingRule.id, {
          name: ruleName,
          condition: { field: condField, op: condOp, value: parsedValue },
          action,
        });
      } else {
        await createRule({
          name: ruleName,
          condition: { field: condField, op: condOp, value: parsedValue },
          action,
          approval_line_id: null,
          priority: approvalRules.length,
          is_active: true,
        });
      }
      setRuleDialog(false);
      resetForm();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggle = async (id: string, active: boolean) => {
    await updateRule(id, { is_active: active });
  };

  const handleDelete = async (id: string) => {
    await deleteRule(id);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/decisions">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">결재 설정</h1>
          <p className="text-sm text-muted-foreground">
            자동 승인 규칙, 에스컬레이션, 기본 결재선을 관리합니다.
          </p>
        </div>
      </div>

      {/* Approval Rules */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">자동 승인 규칙</CardTitle>
              <CardDescription>
                조건에 따라 결재를 자동으로 처리하는 규칙을 설정합니다.
              </CardDescription>
            </div>
            <Button size="sm" onClick={openCreate}>
              <Plus className="mr-1.5 h-3.5 w-3.5" />
              규칙 추가
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {approvalRules.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              등록된 규칙이 없습니다.
            </p>
          ) : (
            <div className="space-y-2">
              {approvalRules.map((rule) => (
                <ApprovalRuleCard
                  key={rule.id}
                  rule={rule}
                  onToggle={handleToggle}
                  onEdit={openEdit}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Escalation Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Clock className="h-4 w-4" />
            에스컬레이션 설정
          </CardTitle>
          <CardDescription>
            결재 지연 시 자동 이관 규칙을 설정합니다.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label className="text-sm">기본 에스컬레이션 시간</Label>
              <div className="mt-1.5 flex items-center gap-2">
                <Input
                  type="number"
                  defaultValue={24}
                  className="w-24"
                />
                <span className="text-sm text-muted-foreground">시간</span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                결재 요청 후 지정 시간 내 미처리 시 상위 결재자에게 자동 이관
              </p>
            </div>
            <div>
              <Label className="text-sm">긴급 결재 에스컬레이션 시간</Label>
              <div className="mt-1.5 flex items-center gap-2">
                <Input
                  type="number"
                  defaultValue={4}
                  className="w-24"
                />
                <span className="text-sm text-muted-foreground">시간</span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                긴급 결재의 경우 더 짧은 시간 적용
              </p>
            </div>
          </div>

          <Separator />

          <div>
            <Label className="text-sm">
              <Bell className="mr-1.5 inline h-3.5 w-3.5" />
              알림 설정
            </Label>
            <div className="mt-2 space-y-2 text-sm text-muted-foreground">
              <p>에스컬레이션 발생 시 이메일 알림을 발송합니다.</p>
              <p>결재 마감 1시간 전 알림을 발송합니다.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Default Approval Lines */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Users className="h-4 w-4" />
            기본 결재선
          </CardTitle>
          <CardDescription>
            팀/부서별 기본 결재자를 설정합니다.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {['기획팀', '마케팅팀', '개발팀', '인사팀'].map((team) => (
              <div
                key={team}
                className="flex items-center justify-between rounded-lg border px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium">{team}</p>
                  <p className="text-xs text-muted-foreground">
                    팀장 → 부서장 → 대표이사
                  </p>
                </div>
                <Button variant="outline" size="sm">
                  수정
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Rule create/edit dialog */}
      <Dialog open={ruleDialog} onOpenChange={setRuleDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingRule ? '규칙 수정' : '새 규칙 추가'}</DialogTitle>
            <DialogDescription>
              조건에 맞는 결재를 자동으로 처리하는 규칙을 설정합니다.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div>
              <Label className="text-sm">규칙 이름</Label>
              <Input
                className="mt-1.5"
                placeholder="예: 소액 경비 자동 승인"
                value={ruleName}
                onChange={(e) => setRuleName(e.target.value)}
              />
            </div>

            <Separator />

            <div>
              <Label className="mb-2 text-sm">조건</Label>
              <div className="flex gap-2">
                <Select value={condField} onValueChange={setCondField}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="amount">금액</SelectItem>
                    <SelectItem value="requester_role">요청자 직급</SelectItem>
                    <SelectItem value="priority">우선순위</SelectItem>
                    <SelectItem value="team">팀</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={condOp} onValueChange={(v) => setCondOp(v as ApprovalRuleCondition['op'])}>
                  <SelectTrigger className="w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="eq">=</SelectItem>
                    <SelectItem value="neq">≠</SelectItem>
                    <SelectItem value="gt">&gt;</SelectItem>
                    <SelectItem value="gte">≥</SelectItem>
                    <SelectItem value="lt">&lt;</SelectItem>
                    <SelectItem value="lte">≤</SelectItem>
                    <SelectItem value="in">포함</SelectItem>
                  </SelectContent>
                </Select>

                <Input
                  className="flex-1"
                  placeholder={condField === 'amount' ? '500000' : '값'}
                  value={condValue}
                  onChange={(e) => setCondValue(e.target.value)}
                />
              </div>
            </div>

            <div>
              <Label className="text-sm">동작</Label>
              <Select value={action} onValueChange={(v) => setAction(v as ApprovalRuleAction)}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="auto_approve">자동 승인</SelectItem>
                  <SelectItem value="skip_step">단계 건너뛰기</SelectItem>
                  <SelectItem value="escalate">에스컬레이션</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setRuleDialog(false)}>
              취소
            </Button>
            <Button
              onClick={handleSave}
              disabled={!ruleName.trim() || isSubmitting}
            >
              {isSubmitting ? '저장 중...' : editingRule ? '수정' : '추가'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
