'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, FileText, LayoutTemplate } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { FlowTemplateCard } from '@/components/flowmap/flow-template-card';
import { useFlowStore } from '@/stores/flow-store';
import type { Flow, SpeedMode } from '@flowmind/shared';

type CreationMethod = 'blank' | 'template';

export default function NewFlowPage() {
  const router = useRouter();
  const { templates, fetchFlows, createFlow, getTemplateStageCount } = useFlowStore();

  const [step, setStep] = useState(1);
  const [method, setMethod] = useState<CreationMethod | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<Flow | null>(null);

  // Step 2 fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [speedMode, setSpeedMode] = useState<SpeedMode>('normal');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Step 3 fields
  const [teamId, setTeamId] = useState('');

  // Load templates
  useState(() => {
    fetchFlows();
  });

  const handleMethodSelect = (m: CreationMethod) => {
    setMethod(m);
    if (m === 'blank') {
      setSelectedTemplate(null);
    }
  };

  const handleTemplateSelect = (template: Flow) => {
    setSelectedTemplate(template);
    setMethod('template');
  };

  const canGoToStep2 = method !== null && (method === 'blank' || selectedTemplate !== null);
  const canGoToStep3 = title.trim().length > 0;

  const handleCreate = () => {
    const id = createFlow({
      title,
      description: description || undefined,
      speed_mode: speedMode,
      template_id: selectedTemplate?.id,
    });
    router.push(`/flows/${id}`);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="size-4" />
        </Button>
        <h1 className="text-2xl font-bold">새 플로우 만들기</h1>
      </div>

      {/* Steps indicator */}
      <div className="flex items-center gap-2">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step >= s
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground'
              }`}
            >
              {s}
            </div>
            <span
              className={`text-sm ${step >= s ? 'text-foreground font-medium' : 'text-muted-foreground'}`}
            >
              {s === 1 ? '방법 선택' : s === 2 ? '플로우 설정' : '팀 배정'}
            </span>
            {s < 3 && <div className="w-8 h-px bg-border" />}
          </div>
        ))}
      </div>

      {/* Step 1: Choose method */}
      {step === 1 && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card
              className={`cursor-pointer transition-all hover:shadow-md ${
                method === 'blank' ? 'ring-2 ring-primary' : ''
              }`}
              onClick={() => handleMethodSelect('blank')}
            >
              <CardHeader>
                <FileText className="size-8 text-primary mb-2" />
                <CardTitle className="text-base">빈 플로우</CardTitle>
                <CardDescription>처음부터 새로 플로우를 설계합니다</CardDescription>
              </CardHeader>
            </Card>
            <Card
              className={`cursor-pointer transition-all hover:shadow-md ${
                method === 'template' ? 'ring-2 ring-primary' : ''
              }`}
              onClick={() => handleMethodSelect('template')}
            >
              <CardHeader>
                <LayoutTemplate className="size-8 text-primary mb-2" />
                <CardTitle className="text-base">템플릿에서 시작</CardTitle>
                <CardDescription>미리 만들어진 템플릿을 기반으로 시작합니다</CardDescription>
              </CardHeader>
            </Card>
          </div>

          {/* Template selector */}
          {method === 'template' && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium">템플릿 선택</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {templates.map((t) => (
                  <FlowTemplateCard
                    key={t.id}
                    template={t}
                    stageCount={getTemplateStageCount(t.id)}
                    onSelect={handleTemplateSelect}
                    isSelected={selectedTemplate?.id === t.id}
                  />
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <Button onClick={() => setStep(2)} disabled={!canGoToStep2}>
              다음
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Step 2: Flow settings */}
      {step === 2 && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">플로우 설정</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>플로우 이름 *</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="예: 신규 서비스 런칭 프로세스"
                />
              </div>

              <div className="space-y-2">
                <Label>설명</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="플로우에 대한 설명을 입력하세요"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label>속도 모드</Label>
                <Select value={speedMode} onValueChange={(v) => setSpeedMode(v as SpeedMode)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="normal">완행 (일반 진행)</SelectItem>
                    <SelectItem value="express">급행 (빠른 진행)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>시작일</Label>
                  <Input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>종료일</Label>
                  <Input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setStep(1)}>
              <ArrowLeft className="size-4" />
              이전
            </Button>
            <Button onClick={() => setStep(3)} disabled={!canGoToStep3}>
              다음
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Step 3: Team assignment */}
      {step === 3 && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">팀 배정</CardTitle>
              <CardDescription>플로우를 담당할 팀과 협업자를 선택하세요</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>담당 팀</Label>
                <Select value={teamId} onValueChange={setTeamId}>
                  <SelectTrigger>
                    <SelectValue placeholder="팀 선택" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="team-1">제품팀</SelectItem>
                    <SelectItem value="team-2">마케팅팀</SelectItem>
                    <SelectItem value="team-3">개발팀</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>협업자 추가</Label>
                <div className="border rounded-md p-4 bg-muted/50 text-center">
                  <p className="text-sm text-muted-foreground">
                    플로우 생성 후 각 단계에서 담당자를 배정할 수 있습니다
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">요약</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">방법</dt>
                  <dd className="font-medium">
                    {method === 'blank' ? '빈 플로우' : `템플릿: ${selectedTemplate?.title}`}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">이름</dt>
                  <dd className="font-medium">{title}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">속도 모드</dt>
                  <dd className="font-medium">{speedMode === 'express' ? '급행' : '완행'}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setStep(2)}>
              <ArrowLeft className="size-4" />
              이전
            </Button>
            <Button onClick={handleCreate}>플로우 만들기</Button>
          </div>
        </div>
      )}
    </div>
  );
}
