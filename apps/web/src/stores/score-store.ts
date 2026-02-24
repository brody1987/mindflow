'use client';

import { create } from 'zustand';

// ------------------------------------------------------------
// Types
// ------------------------------------------------------------

export type DateRangePreset = 'this_week' | 'this_month' | 'last_month' | 'custom';

export interface DateRange {
  start: Date;
  end: Date;
  preset: DateRangePreset;
}

export interface TrendData {
  value: number;
  change: number; // percentage change
  direction: 'up' | 'down' | 'neutral';
  label: string; // e.g. "지난주 대비"
}

export interface PersonalMetrics {
  taskCompletionRate: TrendData;
  deadlineAdherence: TrendData;
  avgResponseTime: TrendData;
  processContribution: TrendData;
  exceptionHandling: TrendData;
}

export interface PerformanceTrendPoint {
  date: string;
  completionRate: number;
  deadlineRate: number;
}

export interface RadarDataPoint {
  axis: string;
  myScore: number;
  teamAvg: number;
}

export interface RecentTask {
  id: string;
  title: string;
  flowName: string;
  status: 'done' | 'in_progress' | 'todo' | 'in_review' | 'cancelled';
  completedAt: string | null;
  wasOnTime: boolean | null;
}

export interface TeamMemberMetrics {
  id: string;
  name: string;
  completionRate: number;
  deadlineAdherence: number;
  tasksCompleted: number;
  tier: 'excellent' | 'good' | 'average' | 'poor';
}

export interface TeamOverviewMetrics {
  avgCompletionRate: TrendData;
  avgDeadlineAdherence: TrendData;
  activeFlows: TrendData;
  totalCompletedTasks: TrendData;
}

// ------------------------------------------------------------
// Mock Data
// ------------------------------------------------------------

function generateTrendDates(days: number): PerformanceTrendPoint[] {
  const points: PerformanceTrendPoint[] = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const month = d.getMonth() + 1;
    const day = d.getDate();
    points.push({
      date: `${month}/${day}`,
      completionRate: Math.round(75 + Math.random() * 20),
      deadlineRate: Math.round(80 + Math.random() * 18),
    });
  }
  return points;
}

const MOCK_PERSONAL_METRICS: PersonalMetrics = {
  taskCompletionRate: { value: 87, change: 5.2, direction: 'up', label: '지난주 대비' },
  deadlineAdherence: { value: 92, change: 3.1, direction: 'up', label: '지난주 대비' },
  avgResponseTime: { value: 2.3, change: -12.5, direction: 'up', label: '지난주 대비' },
  processContribution: { value: 78, change: 1.8, direction: 'up', label: '지난주 대비' },
  exceptionHandling: { value: 12, change: -2, direction: 'down', label: '지난주 대비' },
};

const MOCK_RADAR_DATA: RadarDataPoint[] = [
  { axis: '완료율', myScore: 87, teamAvg: 79 },
  { axis: '마감준수율', myScore: 92, teamAvg: 83 },
  { axis: '응답속도', myScore: 85, teamAvg: 72 },
  { axis: '기여도', myScore: 78, teamAvg: 75 },
  { axis: '변수처리', myScore: 70, teamAvg: 68 },
  { axis: '협업점수', myScore: 88, teamAvg: 80 },
];

const MOCK_RECENT_TASKS: RecentTask[] = [
  { id: '1', title: '마케팅 캠페인 기획서 작성', flowName: '2월 마케팅 캠페인', status: 'done', completedAt: '2026-02-23', wasOnTime: true },
  { id: '2', title: 'SNS 콘텐츠 제작', flowName: '2월 마케팅 캠페인', status: 'done', completedAt: '2026-02-22', wasOnTime: true },
  { id: '3', title: '광고 예산 검토', flowName: '2월 마케팅 캠페인', status: 'done', completedAt: '2026-02-21', wasOnTime: false },
  { id: '4', title: '디자인 시안 피드백', flowName: '신제품 출시 프로세스', status: 'in_review', completedAt: null, wasOnTime: null },
  { id: '5', title: '고객 인터뷰 결과 분석', flowName: 'UX 리서치 프로젝트', status: 'done', completedAt: '2026-02-20', wasOnTime: true },
  { id: '6', title: '경쟁사 분석 보고서', flowName: 'UX 리서치 프로젝트', status: 'done', completedAt: '2026-02-19', wasOnTime: true },
  { id: '7', title: '주간 보고서 제출', flowName: '팀 운영 관리', status: 'done', completedAt: '2026-02-18', wasOnTime: false },
  { id: '8', title: '회의록 정리', flowName: '팀 운영 관리', status: 'in_progress', completedAt: null, wasOnTime: null },
  { id: '9', title: '파트너십 제안서 검토', flowName: '제휴 프로젝트', status: 'done', completedAt: '2026-02-17', wasOnTime: true },
  { id: '10', title: '데이터 마이그레이션 계획', flowName: '시스템 업그레이드', status: 'todo', completedAt: null, wasOnTime: null },
];

const MOCK_TEAM_MEMBERS: TeamMemberMetrics[] = [
  { id: '1', name: '김수진', completionRate: 95, deadlineAdherence: 98, tasksCompleted: 24, tier: 'excellent' },
  { id: '2', name: '이민호', completionRate: 88, deadlineAdherence: 91, tasksCompleted: 21, tier: 'good' },
  { id: '3', name: '박서연', completionRate: 87, deadlineAdherence: 89, tasksCompleted: 19, tier: 'good' },
  { id: '4', name: '정우성', completionRate: 82, deadlineAdherence: 85, tasksCompleted: 18, tier: 'good' },
  { id: '5', name: '최지은', completionRate: 79, deadlineAdherence: 82, tasksCompleted: 16, tier: 'average' },
  { id: '6', name: '한도윤', completionRate: 74, deadlineAdherence: 78, tasksCompleted: 14, tier: 'average' },
  { id: '7', name: '강예린', completionRate: 68, deadlineAdherence: 72, tasksCompleted: 12, tier: 'poor' },
  { id: '8', name: '윤준서', completionRate: 65, deadlineAdherence: 68, tasksCompleted: 10, tier: 'poor' },
];

const MOCK_TEAM_OVERVIEW: TeamOverviewMetrics = {
  avgCompletionRate: { value: 79.8, change: 2.4, direction: 'up', label: '지난주 대비' },
  avgDeadlineAdherence: { value: 82.9, change: 1.7, direction: 'up', label: '지난주 대비' },
  activeFlows: { value: 5, change: 0, direction: 'neutral', label: '지난주 대비' },
  totalCompletedTasks: { value: 134, change: 8.3, direction: 'up', label: '지난주 대비' },
};

// ------------------------------------------------------------
// Store
// ------------------------------------------------------------

function getDefaultDateRange(): DateRange {
  const now = new Date();
  const start = new Date(now);
  start.setDate(now.getDate() - now.getDay()); // start of week (Sunday)
  start.setHours(0, 0, 0, 0);
  return { start, end: now, preset: 'this_week' };
}

interface ScoreState {
  // State
  personalMetrics: PersonalMetrics | null;
  teamOverview: TeamOverviewMetrics | null;
  teamMembers: TeamMemberMetrics[];
  performanceTrend: PerformanceTrendPoint[];
  radarData: RadarDataPoint[];
  recentTasks: RecentTask[];
  dateRange: DateRange;
  isAnonymized: boolean;
  isLoadingPersonal: boolean;
  isLoadingTeam: boolean;

  // Actions
  fetchPersonalMetrics: () => void;
  fetchTeamMetrics: () => void;
  setDateRange: (range: DateRange) => void;
  toggleAnonymize: () => void;
}

export const useScoreStore = create<ScoreState>((set) => ({
  personalMetrics: null,
  teamOverview: null,
  teamMembers: [],
  performanceTrend: [],
  radarData: [],
  recentTasks: [],
  dateRange: getDefaultDateRange(),
  isAnonymized: false,
  isLoadingPersonal: false,
  isLoadingTeam: false,

  fetchPersonalMetrics: () => {
    set({ isLoadingPersonal: true });
    // Simulate async loading with mock data
    setTimeout(() => {
      set({
        personalMetrics: MOCK_PERSONAL_METRICS,
        performanceTrend: generateTrendDates(30),
        radarData: MOCK_RADAR_DATA,
        recentTasks: MOCK_RECENT_TASKS,
        isLoadingPersonal: false,
      });
    }, 300);
  },

  fetchTeamMetrics: () => {
    set({ isLoadingTeam: true });
    setTimeout(() => {
      set({
        teamOverview: MOCK_TEAM_OVERVIEW,
        teamMembers: MOCK_TEAM_MEMBERS,
        isLoadingTeam: false,
      });
    }, 300);
  },

  setDateRange: (range) => set({ dateRange: range }),

  toggleAnonymize: () => set((state) => ({ isAnonymized: !state.isAnonymized })),
}));
