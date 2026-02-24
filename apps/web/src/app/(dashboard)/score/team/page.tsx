'use client';

import { useEffect, useMemo, useState } from 'react';
import { useScoreStore } from '@/stores/score-store';
import { Card, CardContent, CardHeader, CardTitle, CardAction } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { MetricCard } from '@/components/score/metric-card';
import { TeamBarChart } from '@/components/score/team-bar-chart';
import { ScoreDateRange } from '@/components/score/score-date-range';
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from 'recharts';
import {
  ChevronUpIcon,
  ChevronDownIcon,
} from 'lucide-react';
import type { TeamMemberMetrics } from '@/stores/score-store';

const RADAR_AXES = ['완료율', '마감준수율', '응답속도', '기여도', '변수처리', '협업점수'];
const MEMBER_COLORS = [
  '#3b82f6', '#22c55e', '#eab308', '#ef4444',
  '#8b5cf6', '#f97316', '#06b6d4', '#ec4899',
];

type SortField = 'rank' | 'name' | 'completionRate' | 'deadlineAdherence' | 'tasksCompleted';
type SortDir = 'asc' | 'desc';

export default function TeamScorePage() {
  const {
    teamOverview,
    teamMembers,
    dateRange,
    isAnonymized,
    isLoadingTeam,
    fetchTeamMetrics,
    setDateRange,
    toggleAnonymize,
  } = useScoreStore();

  const [sortField, setSortField] = useState<SortField>('completionRate');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  useEffect(() => {
    fetchTeamMetrics();
  }, [fetchTeamMetrics]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  // Sort members and assign rank
  const rankedMembers = useMemo(() => {
    const sorted = [...teamMembers].sort((a, b) => b.completionRate - a.completionRate);
    return sorted.map((m, i) => ({ ...m, rank: i + 1 }));
  }, [teamMembers]);

  const sortedMembers = useMemo(() => {
    const members = [...rankedMembers];
    members.sort((a, b) => {
      const aVal = a[sortField as keyof typeof a] ?? '';
      const bVal = b[sortField as keyof typeof b] ?? '';
      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return members;
  }, [rankedMembers, sortField, sortDir]);

  // Build team radar data
  const teamRadarData = useMemo(() => {
    return RADAR_AXES.map((axis) => {
      const point: Record<string, string | number> = { axis };
      teamMembers.forEach((member, idx) => {
        // Generate realistic scores per axis per member
        const baseScores: Record<string, number> = {
          '완료율': member.completionRate,
          '마감준수율': member.deadlineAdherence,
          '응답속도': Math.max(40, member.completionRate - 5 + Math.round(Math.sin(idx + 1) * 10)),
          '기여도': Math.max(40, member.completionRate - 8 + Math.round(Math.cos(idx + 2) * 8)),
          '변수처리': Math.max(40, member.completionRate - 12 + Math.round(Math.sin(idx + 3) * 12)),
          '협업점수': Math.max(40, member.completionRate + 2 + Math.round(Math.cos(idx) * 6)),
        };
        const key = isAnonymized ? `멤버 ${String.fromCharCode(65 + idx)}` : member.name;
        point[key] = baseScores[axis] ?? member.completionRate;
      });
      return point;
    });
  }, [teamMembers, isAnonymized]);

  const memberKeys = teamMembers.map((m, idx) =>
    isAnonymized ? `멤버 ${String.fromCharCode(65 + idx)}` : m.name
  );

  const getDisplayName = (member: TeamMemberMetrics, idx: number) =>
    isAnonymized ? `멤버 ${String.fromCharCode(65 + idx)}` : member.name;

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    return sortDir === 'asc' ? (
      <ChevronUpIcon className="inline size-3.5" />
    ) : (
      <ChevronDownIcon className="inline size-3.5" />
    );
  };

  if (isLoadingTeam || !teamOverview) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">로딩 중...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold">팀 성과</h1>
          <Select defaultValue="all">
            <SelectTrigger size="sm" className="w-[140px]">
              <SelectValue placeholder="팀 선택" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">전체 팀</SelectItem>
              <SelectItem value="marketing">마케팅팀</SelectItem>
              <SelectItem value="product">제품팀</SelectItem>
              <SelectItem value="engineering">개발팀</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <ScoreDateRange value={dateRange} onChange={setDateRange} />
      </div>

      {/* Team Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="팀 평균 완료율"
          value={teamOverview.avgCompletionRate.value}
          showCircle
          trend={teamOverview.avgCompletionRate}
        />
        <MetricCard
          label="팀 평균 마감 준수율"
          value={teamOverview.avgDeadlineAdherence.value}
          showCircle
          trend={teamOverview.avgDeadlineAdherence}
        />
        <MetricCard
          label="진행 중 플로우 수"
          value={teamOverview.activeFlows.value}
          unit="개"
          trend={teamOverview.activeFlows}
        />
        <MetricCard
          label="총 완료 태스크"
          value={teamOverview.totalCompletedTasks.value}
          unit="건"
          trend={teamOverview.totalCompletedTasks}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Team Comparison Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>멤버별 완료율</CardTitle>
            <CardAction>
              <div className="flex items-center gap-2">
                <Label htmlFor="anonymize-bar" className="text-sm text-muted-foreground">
                  익명화
                </Label>
                <Switch
                  id="anonymize-bar"
                  checked={isAnonymized}
                  onCheckedChange={toggleAnonymize}
                  size="sm"
                />
              </div>
            </CardAction>
          </CardHeader>
          <CardContent>
            <TeamBarChart
              data={teamMembers}
              isAnonymized={isAnonymized}
            />
          </CardContent>
        </Card>

        {/* Team Radar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>팀 레이더 차트</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="w-full h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={teamRadarData} cx="50%" cy="50%" outerRadius="65%">
                  <PolarGrid className="stroke-muted/50" />
                  <PolarAngleAxis dataKey="axis" tick={{ fontSize: 11 }} />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Legend />
                  {memberKeys.map((key, idx) => (
                    <Radar
                      key={key}
                      name={key}
                      dataKey={key}
                      stroke={MEMBER_COLORS[idx % MEMBER_COLORS.length]}
                      fill={MEMBER_COLORS[idx % MEMBER_COLORS.length]}
                      fillOpacity={0.1}
                    />
                  ))}
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Member Ranking Table */}
      <Card>
        <CardHeader>
          <CardTitle>멤버 랭킹</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead
                  className="cursor-pointer select-none w-16"
                  onClick={() => handleSort('rank')}
                >
                  순위 <SortIcon field="rank" />
                </TableHead>
                <TableHead
                  className="cursor-pointer select-none"
                  onClick={() => handleSort('name')}
                >
                  이름 <SortIcon field="name" />
                </TableHead>
                <TableHead
                  className="cursor-pointer select-none"
                  onClick={() => handleSort('completionRate')}
                >
                  완료율 <SortIcon field="completionRate" />
                </TableHead>
                <TableHead
                  className="cursor-pointer select-none"
                  onClick={() => handleSort('deadlineAdherence')}
                >
                  마감 준수율 <SortIcon field="deadlineAdherence" />
                </TableHead>
                <TableHead
                  className="cursor-pointer select-none"
                  onClick={() => handleSort('tasksCompleted')}
                >
                  완료 태스크 <SortIcon field="tasksCompleted" />
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedMembers.map((member, idx) => {
                const origIdx = teamMembers.findIndex((m) => m.id === member.id);
                return (
                  <TableRow key={member.id}>
                    <TableCell>
                      <Badge
                        variant={member.rank <= 3 ? 'default' : 'outline'}
                        className={
                          member.rank === 1
                            ? 'bg-yellow-500 hover:bg-yellow-500'
                            : member.rank === 2
                            ? 'bg-gray-400 hover:bg-gray-400'
                            : member.rank === 3
                            ? 'bg-amber-700 hover:bg-amber-700'
                            : ''
                        }
                      >
                        {member.rank}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">
                      {getDisplayName(member, origIdx)}
                    </TableCell>
                    <TableCell>
                      <span
                        className={
                          member.completionRate >= 80
                            ? 'text-green-500'
                            : member.completionRate >= 50
                            ? 'text-yellow-500'
                            : 'text-red-500'
                        }
                      >
                        {member.completionRate}%
                      </span>
                    </TableCell>
                    <TableCell>
                      <span
                        className={
                          member.deadlineAdherence >= 80
                            ? 'text-green-500'
                            : member.deadlineAdherence >= 50
                            ? 'text-yellow-500'
                            : 'text-red-500'
                        }
                      >
                        {member.deadlineAdherence}%
                      </span>
                    </TableCell>
                    <TableCell>{member.tasksCompleted}건</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
