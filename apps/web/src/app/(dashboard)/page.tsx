'use client';

import Link from 'next/link';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import {
  GitBranch,
  ClipboardList,
  Clock,
  FileCheck,
  Plus,
  ArrowRight,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useAuthStore } from '@/stores/auth-store';
import { ROUTES } from '@/lib/constants';

const stats = [
  {
    label: '진행 중 플로우',
    value: 5,
    icon: GitBranch,
    color: 'text-blue-600',
    bg: 'bg-blue-50 dark:bg-blue-950',
  },
  {
    label: '내 태스크',
    value: 12,
    icon: ClipboardList,
    color: 'text-emerald-600',
    bg: 'bg-emerald-50 dark:bg-emerald-950',
  },
  {
    label: '오늘 마감',
    value: 3,
    icon: Clock,
    color: 'text-orange-600',
    bg: 'bg-orange-50 dark:bg-orange-950',
  },
  {
    label: '대기 중 결재',
    value: 2,
    icon: FileCheck,
    color: 'text-violet-600',
    bg: 'bg-violet-50 dark:bg-violet-950',
  },
];

const recentActivities = [
  {
    id: '1',
    message: '김민수님이 "마케팅 캠페인" 플로우의 콘텐츠 제작 단계를 완료했습니다',
    time: '10분 전',
  },
  {
    id: '2',
    message: '이지은님이 "제품 출시" 플로우에 새 태스크를 추가했습니다',
    time: '30분 전',
  },
  {
    id: '3',
    message: '"분기 리뷰" 결재가 승인되었습니다',
    time: '1시간 전',
  },
  {
    id: '4',
    message: '박서준님이 "고객 온보딩" 플로우를 시작했습니다',
    time: '2시간 전',
  },
  {
    id: '5',
    message: '"신규 채용" 플로우에서 면접 일정 조율 단계가 지연되고 있습니다',
    time: '3시간 전',
  },
  {
    id: '6',
    message: '최유진님이 소통 채널에서 새 메시지를 보냈습니다',
    time: '4시간 전',
  },
];

const myTasks = [
  {
    id: '1',
    title: '마케팅 콘텐츠 초안 작성',
    flow: '마케팅 캠페인',
    dueDate: '2026-02-25',
    priority: 'high' as const,
    status: 'in_progress' as const,
  },
  {
    id: '2',
    title: 'API 문서 리뷰',
    flow: '제품 출시',
    dueDate: '2026-02-26',
    priority: 'medium' as const,
    status: 'todo' as const,
  },
  {
    id: '3',
    title: '사용자 피드백 분석',
    flow: '고객 온보딩',
    dueDate: '2026-02-24',
    priority: 'urgent' as const,
    status: 'in_review' as const,
  },
  {
    id: '4',
    title: '디자인 시스템 업데이트',
    flow: '제품 출시',
    dueDate: '2026-02-28',
    priority: 'low' as const,
    status: 'todo' as const,
  },
];

const priorityColors: Record<string, string> = {
  urgent: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
  high: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300',
  medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300',
  low: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
};

const priorityLabels: Record<string, string> = {
  urgent: '긴급',
  high: '높음',
  medium: '보통',
  low: '낮음',
};

const statusLabels: Record<string, string> = {
  todo: '할 일',
  in_progress: '진행 중',
  in_review: '리뷰 중',
  done: '완료',
};

export default function DashboardPage() {
  const { profile } = useAuthStore();
  const today = format(new Date(), 'yyyy년 M월 d일 EEEE', { locale: ko });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold tracking-tight">
          안녕하세요, {profile?.full_name ?? '사용자'}님
        </h2>
        <p className="text-muted-foreground">{today}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="flex items-center gap-4 p-6">
              <div className={`rounded-lg p-3 ${stat.bg}`}>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="text-2xl font-bold">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">내 태스크</CardTitle>
              <CardDescription>할당된 태스크 목록</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href={ROUTES.FLOWS}>
                전체 보기
                <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>태스크</TableHead>
                  <TableHead className="hidden md:table-cell">플로우</TableHead>
                  <TableHead>우선순위</TableHead>
                  <TableHead className="hidden sm:table-cell">상태</TableHead>
                  <TableHead className="hidden md:table-cell">마감일</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {myTasks.map((task) => (
                  <TableRow key={task.id}>
                    <TableCell className="font-medium">{task.title}</TableCell>
                    <TableCell className="hidden text-muted-foreground md:table-cell">
                      {task.flow}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={priorityColors[task.priority]}
                      >
                        {priorityLabels[task.priority]}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <Badge variant="outline">
                        {statusLabels[task.status]}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground md:table-cell">
                      {format(new Date(task.dueDate), 'M/d')}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">최근 활동</CardTitle>
            <CardDescription>팀의 최근 활동 내역</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[300px] pr-4">
              <div className="space-y-4">
                {recentActivities.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex gap-3 border-b pb-3 last:border-0"
                  >
                    <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" />
                    <div className="space-y-1">
                      <p className="text-sm leading-relaxed">
                        {activity.message}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {activity.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href={ROUTES.FLOW_NEW}>
            <Plus className="mr-2 h-4 w-4" />
            새 플로우 만들기
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href={ROUTES.FLOWS}>
            <ClipboardList className="mr-2 h-4 w-4" />
            태스크 확인
          </Link>
        </Button>
      </div>
    </div>
  );
}
