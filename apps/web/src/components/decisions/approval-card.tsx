'use client';

import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { ko } from 'date-fns/locale';
import { Check, X, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EscalationBadge } from './escalation-badge';
import type { ApprovalWithDetails } from '@/stores/decision-store';

interface ApprovalCardProps {
  approval: ApprovalWithDetails;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
}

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

function getInitials(name: string): string {
  return name.slice(0, 2);
}

export function ApprovalCard({ approval, onApprove, onReject }: ApprovalCardProps) {
  const isPending = approval.status === 'pending';

  return (
    <Link href={`/decisions/${approval.id}`}>
      <Card className="group relative overflow-hidden py-0 transition-shadow hover:shadow-md">
        {/* Priority color bar */}
        <div
          className={cn(
            'absolute left-0 top-0 h-full w-1',
            approval.priority === 'urgent' ? 'bg-red-500' : 'bg-blue-500',
          )}
        />

        <div className="flex items-start gap-4 p-4 pl-5">
          {/* Requester avatar */}
          <Avatar className="mt-0.5 h-9 w-9 shrink-0">
            <AvatarImage src={approval.requester.avatar_url ?? undefined} />
            <AvatarFallback className="text-xs">
              {getInitials(approval.requester.full_name)}
            </AvatarFallback>
          </Avatar>

          {/* Content */}
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="truncate text-sm font-semibold">{approval.title}</h3>
                  {approval.priority === 'urgent' && (
                    <Badge variant="destructive" className="shrink-0 text-[10px] px-1.5 py-0">
                      긴급
                    </Badge>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {approval.requester.full_name}
                  {approval.requester.job_title && ` · ${approval.requester.job_title}`}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {getStatusBadge(approval.status)}
              </div>
            </div>

            {/* Meta info */}
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
              {approval.flow_title && (
                <span className="flex items-center gap-1">
                  <ExternalLink className="h-3 w-3" />
                  {approval.flow_title}
                </span>
              )}
              {approval.amount != null && (
                <span className="font-medium text-foreground">
                  {formatAmount(approval.amount)}
                </span>
              )}
              <span>
                {formatDistanceToNow(new Date(approval.created_at), {
                  addSuffix: true,
                  locale: ko,
                })}
              </span>
              <EscalationBadge
                escalation={approval.escalation}
                deadline={isPending ? approval.deadline : null}
              />
            </div>
          </div>

          {/* Quick actions (pending only) */}
          {isPending && (onApprove || onReject) && (
            <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
              {onApprove && (
                <Button
                  size="icon-xs"
                  className="bg-emerald-600 hover:bg-emerald-700"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onApprove(approval.id);
                  }}
                >
                  <Check className="h-3 w-3" />
                </Button>
              )}
              {onReject && (
                <Button
                  size="icon-xs"
                  variant="destructive"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onReject(approval.id);
                  }}
                >
                  <X className="h-3 w-3" />
                </Button>
              )}
            </div>
          )}
        </div>
      </Card>
    </Link>
  );
}
