'use client';

import { Check, X, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { ApprovalStepUI } from '@/stores/decision-store';
import { formatDistanceToNow } from 'date-fns';
import { ko } from 'date-fns/locale';

interface ApprovalStepperProps {
  steps: ApprovalStepUI[];
  currentStep: number;
}

function getStepIcon(status: string, isCurrent: boolean) {
  if (status === 'approved') {
    return (
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-white">
        <Check className="h-4 w-4" />
      </div>
    );
  }
  if (status === 'rejected') {
    return (
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-500 text-white">
        <X className="h-4 w-4" />
      </div>
    );
  }
  if (isCurrent) {
    return (
      <div className="relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-primary bg-primary/10">
        <Clock className="h-4 w-4 text-primary" />
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-primary animate-pulse" />
      </div>
    );
  }
  return (
    <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-muted bg-muted/50">
      <Clock className="h-4 w-4 text-muted-foreground" />
    </div>
  );
}

function getInitials(name: string): string {
  return name.slice(0, 2);
}

export function ApprovalStepper({ steps, currentStep }: ApprovalStepperProps) {
  return (
    <div className="flex items-start gap-0 overflow-x-auto py-4">
      {steps.map((step, index) => {
        const isCurrent = index === currentStep && step.status === 'pending';
        const isLast = index === steps.length - 1;

        return (
          <div key={`${step.approver_id}-${step.order}`} className="flex items-start">
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex flex-col items-center gap-2 px-2">
                  {/* Step icon */}
                  {getStepIcon(step.status, isCurrent)}

                  {/* Avatar */}
                  <Avatar className="h-7 w-7">
                    <AvatarImage src={step.avatar_url ?? undefined} />
                    <AvatarFallback className="text-[10px]">
                      {getInitials(step.name)}
                    </AvatarFallback>
                  </Avatar>

                  {/* Name & role */}
                  <div className="text-center">
                    <p className={cn(
                      'text-xs font-medium whitespace-nowrap',
                      isCurrent && 'text-primary',
                    )}>
                      {step.name}
                    </p>
                    <p className="text-[10px] text-muted-foreground whitespace-nowrap">
                      {step.role}
                    </p>
                  </div>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <div className="text-xs">
                  <p className="font-medium">{step.name} ({step.role})</p>
                  {step.status === 'approved' && step.decided_at && (
                    <p className="text-emerald-600">
                      승인 · {formatDistanceToNow(new Date(step.decided_at), { addSuffix: true, locale: ko })}
                    </p>
                  )}
                  {step.status === 'rejected' && step.decided_at && (
                    <p className="text-red-600">
                      반려 · {formatDistanceToNow(new Date(step.decided_at), { addSuffix: true, locale: ko })}
                    </p>
                  )}
                  {step.status === 'pending' && (
                    <p className="text-muted-foreground">대기 중</p>
                  )}
                  {step.comment && (
                    <p className="mt-1 text-muted-foreground">&quot;{step.comment}&quot;</p>
                  )}
                </div>
              </TooltipContent>
            </Tooltip>

            {/* Connector line */}
            {!isLast && (
              <div className="mt-4 flex items-center">
                <div
                  className={cn(
                    'h-0.5 w-12 md:w-20',
                    step.status === 'approved' ? 'bg-emerald-500' : 'bg-muted',
                  )}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
