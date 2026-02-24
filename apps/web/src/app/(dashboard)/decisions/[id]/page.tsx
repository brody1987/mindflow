'use client';

import { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import {
  ArrowLeft,
  ExternalLink,
  Paperclip,
  FileText,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { ApprovalStepper } from '@/components/decisions/approval-stepper';
import { ApprovalActionDialog } from '@/components/decisions/approval-action-dialog';
import { DecisionTimeline } from '@/components/decisions/decision-timeline';
import { EscalationBadge } from '@/components/decisions/escalation-badge';
import { useDecisionStore } from '@/stores/decision-store';

function getStatusBadge(status: string) {
  switch (status) {
    case 'pending':
      return <Badge className="bg-amber-50 text-amber-700 border-amber-200">대기 중</Badge>;
    case 'approved':
      return <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200">승인됨</Badge>;
    case 'rejected':
      return <Badge variant="destructive">반려됨</Badge>;
    case 'escalated':
      return <Badge className="bg-orange-50 text-orange-700 border-orange-200">에스컬레이션</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
}

function formatAmount(amount: number): string {
  return new Intl.NumberFormat('ko-KR').format(amount) + '원';
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
}

function getInitials(name: string): string {
  return name.slice(0, 2);
}

export default function DecisionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const {
    currentApproval,
    timeline,
    isLoading,
    fetchApproval,
    approveApproval,
    rejectApproval,
    holdApproval,
  } = useDecisionStore();

  const [actionDialog, setActionDialog] = useState<{
    open: boolean;
    type: 'approve' | 'reject' | 'hold';
  }>({ open: false, type: 'approve' });

  useEffect(() => {
    fetchApproval(id);
  }, [id, fetchApproval]);

  const handleConfirmAction = async (comment: string) => {
    if (actionDialog.type === 'approve') {
      await approveApproval(id, comment);
    } else if (actionDialog.type === 'reject') {
      await rejectApproval(id, comment);
    } else {
      await holdApproval(id, comment);
    }
  };

  if (isLoading || !currentApproval) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  const isPending = currentApproval.status === 'pending';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/decisions">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold">{currentApproval.title}</h1>
              {getStatusBadge(currentApproval.status)}
              {currentApproval.priority === 'urgent' && (
                <Badge variant="destructive" className="text-[10px] px-1.5 py-0">
                  긴급
                </Badge>
              )}
            </div>
            <EscalationBadge
              escalation={currentApproval.escalation}
              deadline={isPending ? currentApproval.deadline : null}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main content */}
        <div className="space-y-6 lg:col-span-2">
          {/* Info section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">결재 정보</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Requester */}
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={currentApproval.requester.avatar_url ?? undefined} />
                  <AvatarFallback>
                    {getInitials(currentApproval.requester.full_name)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium">{currentApproval.requester.full_name}</p>
                  <p className="text-xs text-muted-foreground">
                    {currentApproval.requester.job_title}
                    {' · '}
                    {format(new Date(currentApproval.created_at), 'M월 d일 HH:mm', { locale: ko })}
                  </p>
                </div>
              </div>

              <Separator />

              {/* Related flow/task */}
              {(currentApproval.flow_title || currentApproval.task_title) && (
                <div className="flex items-center gap-2 text-sm">
                  <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-muted-foreground">관련:</span>
                  {currentApproval.flow_title && (
                    <span className="font-medium">{currentApproval.flow_title}</span>
                  )}
                  {currentApproval.flow_title && currentApproval.task_title && (
                    <span className="text-muted-foreground">/</span>
                  )}
                  {currentApproval.task_title && (
                    <span>{currentApproval.task_title}</span>
                  )}
                </div>
              )}

              {/* Description */}
              {currentApproval.description && (
                <div>
                  <p className="mb-1 text-xs font-medium text-muted-foreground">설명</p>
                  <p className="text-sm leading-relaxed">{currentApproval.description}</p>
                </div>
              )}

              {/* Amount */}
              {currentApproval.amount != null && (
                <div>
                  <p className="mb-1 text-xs font-medium text-muted-foreground">금액</p>
                  <p className="text-lg font-semibold">
                    {formatAmount(currentApproval.amount)}
                  </p>
                </div>
              )}

              {/* Attachments */}
              {currentApproval.attachments.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-medium text-muted-foreground">
                    <Paperclip className="mr-1 inline h-3 w-3" />
                    첨부파일 ({currentApproval.attachments.length})
                  </p>
                  <div className="space-y-1.5">
                    {currentApproval.attachments.map((file) => (
                      <div
                        key={file.id}
                        className="flex items-center gap-2 rounded-md border px-3 py-2 text-sm"
                      >
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <span className="flex-1 truncate">{file.file_name}</span>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {formatFileSize(file.file_size)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Approval line stepper */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">결재선</CardTitle>
            </CardHeader>
            <CardContent>
              <ApprovalStepper
                steps={currentApproval.steps}
                currentStep={currentApproval.current_step}
              />
            </CardContent>
          </Card>

          {/* Action buttons (for pending only) */}
          {isPending && (
            <Card>
              <CardContent className="flex flex-wrap gap-3 pt-6">
                <Button
                  className="bg-emerald-600 hover:bg-emerald-700"
                  onClick={() => setActionDialog({ open: true, type: 'approve' })}
                >
                  승인
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => setActionDialog({ open: true, type: 'reject' })}
                >
                  반려
                </Button>
                <Button
                  variant="outline"
                  className="border-amber-300 text-amber-700 hover:bg-amber-50"
                  onClick={() => setActionDialog({ open: true, type: 'hold' })}
                >
                  보류
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Decision comment (for decided) */}
          {currentApproval.decision_comment && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">결재 의견</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="rounded-md bg-muted px-3 py-2 text-sm">
                  {currentApproval.decision_comment}
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar - Timeline */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">처리 이력</CardTitle>
            </CardHeader>
            <CardContent>
              <DecisionTimeline entries={timeline} />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Action dialog */}
      <ApprovalActionDialog
        open={actionDialog.open}
        onOpenChange={(open) => setActionDialog((s) => ({ ...s, open }))}
        type={actionDialog.type}
        onConfirm={handleConfirmAction}
      />
    </div>
  );
}
