'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';

interface ApprovalActionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: 'approve' | 'reject' | 'hold';
  onConfirm: (comment: string) => Promise<void>;
}

const CONFIG = {
  approve: {
    title: '승인',
    description: '이 결재를 승인하시겠습니까?',
    buttonLabel: '승인',
    buttonClass: 'bg-emerald-600 hover:bg-emerald-700',
    commentRequired: false,
    commentPlaceholder: '코멘트 (선택사항)',
  },
  reject: {
    title: '반려',
    description: '이 결재를 반려하시겠습니까? 반려 사유를 입력해주세요.',
    buttonLabel: '반려',
    buttonClass: '',
    commentRequired: true,
    commentPlaceholder: '반려 사유를 입력해주세요 (필수)',
  },
  hold: {
    title: '보류',
    description: '이 결재를 보류하시겠습니까?',
    buttonLabel: '보류',
    buttonClass: 'bg-amber-600 hover:bg-amber-700',
    commentRequired: false,
    commentPlaceholder: '보류 사유 (선택사항)',
  },
};

export function ApprovalActionDialog({
  open,
  onOpenChange,
  type,
  onConfirm,
}: ApprovalActionDialogProps) {
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const config = CONFIG[type];
  const canSubmit = !config.commentRequired || comment.trim().length > 0;

  const handleConfirm = async () => {
    if (!canSubmit) return;
    setIsSubmitting(true);
    try {
      await onConfirm(comment);
      setComment('');
      onOpenChange(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{config.title}</DialogTitle>
          <DialogDescription>{config.description}</DialogDescription>
        </DialogHeader>

        <div className="py-2">
          <Textarea
            placeholder={config.commentPlaceholder}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
          />
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            취소
          </Button>
          <Button
            variant={type === 'reject' ? 'destructive' : 'default'}
            className={config.buttonClass}
            onClick={handleConfirm}
            disabled={!canSubmit || isSubmitting}
          >
            {isSubmitting ? '처리 중...' : config.buttonLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
