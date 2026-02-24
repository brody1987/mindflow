'use client';

import { useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

interface AiSummaryButtonProps {
  threadTitle: string;
}

const mockSummary = {
  decisions: [
    '1차 콘텐츠 초안 마감일을 이번 주 금요일로 확정',
    '디자인 시안은 이지은 담당, 피드백 기한 내일까지',
    '레퍼런스 자료를 기반으로 톤앤매너 통일',
  ],
  topics: ['콘텐츠 제작 일정', '디자인 시안 리뷰', '레퍼런스 자료 공유', '피드백 프로세스'],
  nextSteps: [
    '김민수: 디자인 시안 피드백 제공 (내일까지)',
    '이지은: 피드백 반영 후 2차 시안 작업',
    '최유진: 콘텐츠 카피 초안 작성',
  ],
};

export function AiSummaryButton({ threadTitle }: AiSummaryButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [summary, setSummary] = useState<typeof mockSummary | null>(null);
  const [open, setOpen] = useState(false);

  const handleGenerate = async () => {
    setIsLoading(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setSummary(mockSummary);
    setIsLoading(false);
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen && !summary) {
      handleGenerate();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5">
          <Sparkles className="h-3.5 w-3.5" />
          AI 요약
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>AI 대화 요약</DialogTitle>
          <DialogDescription>{threadTitle}</DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex flex-col items-center gap-3 py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">대화를 분석하고 있습니다...</p>
          </div>
        ) : summary ? (
          <div className="space-y-4">
            <div>
              <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
                <span className="inline-block h-2 w-2 rounded-full bg-yellow-400" />
                핵심 결정사항
              </h4>
              <ul className="space-y-1.5">
                {summary.decisions.map((d, i) => (
                  <li key={i} className="text-sm text-muted-foreground">
                    · {d}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
                <span className="inline-block h-2 w-2 rounded-full bg-blue-400" />
                논의 주제
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {summary.topics.map((t, i) => (
                  <span
                    key={i}
                    className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
                다음 단계
              </h4>
              <ul className="space-y-1.5">
                {summary.nextSteps.map((s, i) => (
                  <li key={i} className="text-sm text-muted-foreground">
                    · {s}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
