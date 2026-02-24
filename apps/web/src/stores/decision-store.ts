'use client';

import { create } from 'zustand';
import type {
  Approval,
  ApprovalStatus,
  ApprovalRule,
  ApprovalRuleCondition,
  ApprovalRuleAction,
  ApprovalStep,
  ApprovalLine,
  Escalation,
  Profile,
} from '@flowmind/shared';

// ------------------------------------------------------------
// Extended types for UI
// ------------------------------------------------------------

export interface ApprovalStepUI extends ApprovalStep {
  name: string;
  avatar_url: string | null;
  status: 'pending' | 'approved' | 'rejected';
  decided_at: string | null;
  comment: string | null;
}

export interface ApprovalWithDetails extends Approval {
  requester: Pick<Profile, 'id' | 'full_name' | 'avatar_url' | 'job_title'>;
  flow_title: string | null;
  task_title: string | null;
  priority: 'urgent' | 'normal';
  deadline: string | null;
  amount: number | null;
  steps: ApprovalStepUI[];
  attachments: { id: string; file_name: string; file_size: number }[];
  escalation: Escalation | null;
}

export interface DecisionTimelineEntry {
  id: string;
  type: 'submit' | 'approve' | 'reject' | 'hold' | 'escalate' | 'system' | 'comment';
  actor: Pick<Profile, 'id' | 'full_name' | 'avatar_url'> | null;
  message: string;
  comment: string | null;
  created_at: string;
}

export interface ApprovalStats {
  pending: number;
  todayProcessed: number;
  avgTimeMinutes: number;
  weeklyRate: number;
}

export type ApprovalTab = 'pending' | 'approved' | 'rejected' | 'all';

interface DecisionState {
  // List state
  approvals: ApprovalWithDetails[];
  activeTab: ApprovalTab;
  searchQuery: string;
  urgencyFilter: 'all' | 'urgent' | 'normal';
  stats: ApprovalStats;
  isLoading: boolean;

  // Detail state
  currentApproval: ApprovalWithDetails | null;
  timeline: DecisionTimelineEntry[];

  // Rules state
  approvalRules: ApprovalRule[];

  // Actions - list
  setActiveTab: (tab: ApprovalTab) => void;
  setSearchQuery: (query: string) => void;
  setUrgencyFilter: (filter: 'all' | 'urgent' | 'normal') => void;
  fetchApprovals: () => Promise<void>;

  // Actions - detail
  fetchApproval: (id: string) => Promise<void>;
  approveApproval: (id: string, comment: string) => Promise<void>;
  rejectApproval: (id: string, comment: string) => Promise<void>;
  holdApproval: (id: string, comment: string) => Promise<void>;

  // Actions - rules
  fetchRules: () => Promise<void>;
  createRule: (rule: Omit<ApprovalRule, 'id' | 'organization_id' | 'created_at' | 'updated_at'>) => Promise<void>;
  updateRule: (id: string, updates: Partial<ApprovalRule>) => Promise<void>;
  deleteRule: (id: string) => Promise<void>;

  // Filtered getters
  filteredApprovals: () => ApprovalWithDetails[];
}

// ------------------------------------------------------------
// Mock Data
// ------------------------------------------------------------

const MOCK_PROFILES: Record<string, Pick<Profile, 'id' | 'full_name' | 'avatar_url' | 'job_title'>> = {
  'p1': { id: 'p1', full_name: '김민수', avatar_url: null, job_title: '마케팅팀 과장' },
  'p2': { id: 'p2', full_name: '이지은', avatar_url: null, job_title: '인사팀 대리' },
  'p3': { id: 'p3', full_name: '박성호', avatar_url: null, job_title: '기획팀 팀장' },
  'p4': { id: 'p4', full_name: '정수연', avatar_url: null, job_title: '재무팀 과장' },
  'p5': { id: 'p5', full_name: '최영진', avatar_url: null, job_title: '대표이사' },
  'p6': { id: 'p6', full_name: '한서윤', avatar_url: null, job_title: '개발팀 시니어' },
  'p7': { id: 'p7', full_name: '오준혁', avatar_url: null, job_title: '영업팀 차장' },
};

const now = new Date();
const hours = (h: number) => new Date(now.getTime() + h * 60 * 60 * 1000).toISOString();
const hoursAgo = (h: number) => new Date(now.getTime() - h * 60 * 60 * 1000).toISOString();
const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000).toISOString();

const MOCK_APPROVALS: ApprovalWithDetails[] = [
  {
    id: 'apr-1',
    organization_id: 'org-1',
    approval_line_id: 'al-1',
    stage_id: 'stg-1',
    requested_by: 'p1',
    current_step: 1,
    status: 'pending',
    title: '마케팅 예산 집행 승인',
    description: '2025년 하반기 디지털 마케팅 캠페인 예산 집행 승인 요청입니다. Google Ads, Meta 광고, 인플루언서 협업 포함.',
    decided_at: null,
    decided_by: null,
    decision_comment: null,
    created_at: hoursAgo(5),
    updated_at: hoursAgo(5),
    requester: MOCK_PROFILES['p1'],
    flow_title: '하반기 마케팅 캠페인',
    task_title: '광고 예산 확정',
    priority: 'urgent',
    deadline: hours(3),
    amount: 5000000,
    steps: [
      { approver_id: 'p3', role: '팀장', order: 0, name: '박성호', avatar_url: null, status: 'approved', decided_at: hoursAgo(4), comment: '예산 규모 적정합니다.' },
      { approver_id: 'p4', role: '재무팀 과장', order: 1, name: '정수연', avatar_url: null, status: 'pending', decided_at: null, comment: null },
      { approver_id: 'p5', role: '대표이사', order: 2, name: '최영진', avatar_url: null, status: 'pending', decided_at: null, comment: null },
    ],
    attachments: [
      { id: 'att-1', file_name: '마케팅_예산안_2025H2.xlsx', file_size: 245760 },
      { id: 'att-2', file_name: '캠페인_기획서.pdf', file_size: 1048576 },
    ],
    escalation: null,
  },
  {
    id: 'apr-2',
    organization_id: 'org-1',
    approval_line_id: 'al-2',
    stage_id: 'stg-2',
    requested_by: 'p2',
    current_step: 0,
    status: 'pending',
    title: '신규 채용 승인 요청',
    description: '프론트엔드 개발자 시니어 1명 채용 요청입니다. 연봉 협상 범위: 7,000~8,500만원.',
    decided_at: null,
    decided_by: null,
    decision_comment: null,
    created_at: hoursAgo(12),
    updated_at: hoursAgo(12),
    requester: MOCK_PROFILES['p2'],
    flow_title: '개발팀 인력 확충',
    task_title: '채용 승인',
    priority: 'normal',
    deadline: hours(48),
    amount: null,
    steps: [
      { approver_id: 'p3', role: '팀장', order: 0, name: '박성호', avatar_url: null, status: 'pending', decided_at: null, comment: null },
      { approver_id: 'p5', role: '대표이사', order: 1, name: '최영진', avatar_url: null, status: 'pending', decided_at: null, comment: null },
    ],
    attachments: [
      { id: 'att-3', file_name: '채용_요청서_FE시니어.docx', file_size: 102400 },
    ],
    escalation: null,
  },
  {
    id: 'apr-3',
    organization_id: 'org-1',
    approval_line_id: 'al-1',
    stage_id: 'stg-3',
    requested_by: 'p7',
    current_step: 0,
    status: 'pending',
    title: '외부 업체 계약 검토',
    description: '클라우드 인프라 운영 업체 변경 관련 신규 계약 검토 요청. 연간 계약금 3,600만원.',
    decided_at: null,
    decided_by: null,
    decision_comment: null,
    created_at: hoursAgo(2),
    updated_at: hoursAgo(2),
    requester: MOCK_PROFILES['p7'],
    flow_title: '인프라 현대화 프로젝트',
    task_title: '업체 선정 및 계약',
    priority: 'urgent',
    deadline: hours(6),
    amount: 36000000,
    steps: [
      { approver_id: 'p6', role: '기술 검토', order: 0, name: '한서윤', avatar_url: null, status: 'pending', decided_at: null, comment: null },
      { approver_id: 'p4', role: '재무 검토', order: 1, name: '정수연', avatar_url: null, status: 'pending', decided_at: null, comment: null },
      { approver_id: 'p5', role: '최종 승인', order: 2, name: '최영진', avatar_url: null, status: 'pending', decided_at: null, comment: null },
    ],
    attachments: [
      { id: 'att-4', file_name: '계약서_초안.pdf', file_size: 2097152 },
      { id: 'att-5', file_name: '업체_비교표.xlsx', file_size: 153600 },
      { id: 'att-6', file_name: '기술_검토_보고서.pdf', file_size: 512000 },
    ],
    escalation: {
      id: 'esc-1',
      approval_id: 'apr-3',
      from_profile_id: null,
      to_profile_id: 'p5',
      reason: 'timeout',
      timeout_hours: 8,
      escalated_at: hours(6),
    },
  },
  {
    id: 'apr-4',
    organization_id: 'org-1',
    approval_line_id: 'al-3',
    stage_id: 'stg-4',
    requested_by: 'p1',
    current_step: 1,
    status: 'approved',
    title: '출장 경비 승인',
    description: '부산 거래처 미팅 출장 경비 승인 요청. 교통비 + 숙박비 + 식비.',
    decided_at: daysAgo(1),
    decided_by: 'p3',
    decision_comment: '승인합니다. 일정 잘 마무리하세요.',
    created_at: daysAgo(3),
    updated_at: daysAgo(1),
    requester: MOCK_PROFILES['p1'],
    flow_title: '거래처 관리',
    task_title: '부산 출장',
    priority: 'normal',
    deadline: daysAgo(1),
    amount: 800000,
    steps: [
      { approver_id: 'p3', role: '팀장', order: 0, name: '박성호', avatar_url: null, status: 'approved', decided_at: daysAgo(2), comment: null },
      { approver_id: 'p4', role: '재무팀', order: 1, name: '정수연', avatar_url: null, status: 'approved', decided_at: daysAgo(1), comment: '경비 처리 완료.' },
    ],
    attachments: [
      { id: 'att-7', file_name: '출장_신청서.pdf', file_size: 81920 },
    ],
    escalation: null,
  },
  {
    id: 'apr-5',
    organization_id: 'org-1',
    approval_line_id: 'al-1',
    stage_id: 'stg-5',
    requested_by: 'p6',
    current_step: 0,
    status: 'rejected',
    title: '신상품 샘플 제작 승인',
    description: '신규 라인업 샘플 제작 요청. 3종 × 100개 = 300개 샘플.',
    decided_at: daysAgo(2),
    decided_by: 'p3',
    decision_comment: '현재 재고 상황을 고려하면 시기상조입니다. 다음 분기에 재검토 부탁드립니다.',
    created_at: daysAgo(5),
    updated_at: daysAgo(2),
    requester: MOCK_PROFILES['p6'],
    flow_title: '신제품 출시 프로세스',
    task_title: '샘플 제작',
    priority: 'normal',
    deadline: daysAgo(3),
    amount: 2500000,
    steps: [
      { approver_id: 'p3', role: '팀장', order: 0, name: '박성호', avatar_url: null, status: 'rejected', decided_at: daysAgo(2), comment: '시기상조. 다음 분기 재검토.' },
      { approver_id: 'p5', role: '대표이사', order: 1, name: '최영진', avatar_url: null, status: 'pending', decided_at: null, comment: null },
    ],
    attachments: [],
    escalation: null,
  },
  {
    id: 'apr-6',
    organization_id: 'org-1',
    approval_line_id: 'al-3',
    stage_id: 'stg-6',
    requested_by: 'p4',
    current_step: 1,
    status: 'approved',
    title: '사무용품 구매 승인',
    description: '분기별 사무용품 일괄 구매 요청.',
    decided_at: daysAgo(4),
    decided_by: 'p3',
    decision_comment: '승인.',
    created_at: daysAgo(6),
    updated_at: daysAgo(4),
    requester: MOCK_PROFILES['p4'],
    flow_title: null,
    task_title: null,
    priority: 'normal',
    deadline: daysAgo(4),
    amount: 350000,
    steps: [
      { approver_id: 'p3', role: '팀장', order: 0, name: '박성호', avatar_url: null, status: 'approved', decided_at: daysAgo(5), comment: null },
      { approver_id: 'p5', role: '대표이사', order: 1, name: '최영진', avatar_url: null, status: 'approved', decided_at: daysAgo(4), comment: null },
    ],
    attachments: [
      { id: 'att-8', file_name: '구매_목록.xlsx', file_size: 40960 },
    ],
    escalation: null,
  },
  {
    id: 'apr-7',
    organization_id: 'org-1',
    approval_line_id: 'al-2',
    stage_id: 'stg-7',
    requested_by: 'p2',
    current_step: 0,
    status: 'pending',
    title: '연차 사용 승인',
    description: '7월 21일~25일 하계 휴가 연차 사용 승인 요청.',
    decided_at: null,
    decided_by: null,
    decision_comment: null,
    created_at: hoursAgo(1),
    updated_at: hoursAgo(1),
    requester: MOCK_PROFILES['p2'],
    flow_title: null,
    task_title: null,
    priority: 'normal',
    deadline: hours(72),
    amount: null,
    steps: [
      { approver_id: 'p3', role: '팀장', order: 0, name: '박성호', avatar_url: null, status: 'pending', decided_at: null, comment: null },
    ],
    attachments: [],
    escalation: null,
  },
];

const MOCK_TIMELINE: Record<string, DecisionTimelineEntry[]> = {
  'apr-1': [
    { id: 't1', type: 'submit', actor: MOCK_PROFILES['p1'], message: '결재 요청을 등록했습니다.', comment: null, created_at: hoursAgo(5) },
    { id: 't2', type: 'approve', actor: MOCK_PROFILES['p3'], message: '1단계 승인 완료', comment: '예산 규모 적정합니다.', created_at: hoursAgo(4) },
    { id: 't3', type: 'system', actor: null, message: '2단계 결재자 정수연님에게 결재 요청이 전달되었습니다.', comment: null, created_at: hoursAgo(4) },
  ],
  'apr-3': [
    { id: 't4', type: 'submit', actor: MOCK_PROFILES['p7'], message: '결재 요청을 등록했습니다.', comment: null, created_at: hoursAgo(2) },
    { id: 't5', type: 'system', actor: null, message: '1단계 결재자 한서윤님에게 결재 요청이 전달되었습니다.', comment: null, created_at: hoursAgo(2) },
    { id: 't6', type: 'system', actor: null, message: '8시간 후 상위 결재자에게 자동 이관 예정', comment: null, created_at: hoursAgo(2) },
  ],
  'apr-5': [
    { id: 't7', type: 'submit', actor: MOCK_PROFILES['p6'], message: '결재 요청을 등록했습니다.', comment: null, created_at: daysAgo(5) },
    { id: 't8', type: 'reject', actor: MOCK_PROFILES['p3'], message: '반려 처리되었습니다.', comment: '시기상조. 다음 분기 재검토.', created_at: daysAgo(2) },
  ],
};

const MOCK_RULES: ApprovalRule[] = [
  {
    id: 'rule-1',
    organization_id: 'org-1',
    name: '소액 경비 자동 승인',
    condition: { field: 'amount', op: 'lte', value: 500000 },
    action: 'auto_approve',
    approval_line_id: null,
    priority: 1,
    is_active: true,
    created_at: daysAgo(30),
    updated_at: daysAgo(30),
  },
  {
    id: 'rule-2',
    organization_id: 'org-1',
    name: '팀장급 이상 자동 승인',
    condition: { field: 'requester_role', op: 'in', value: ['manager', 'admin', 'owner'] },
    action: 'skip_step',
    approval_line_id: 'al-3',
    priority: 2,
    is_active: true,
    created_at: daysAgo(20),
    updated_at: daysAgo(20),
  },
  {
    id: 'rule-3',
    organization_id: 'org-1',
    name: '긴급 결재 에스컬레이션',
    condition: { field: 'priority', op: 'eq', value: 'urgent' },
    action: 'escalate',
    approval_line_id: null,
    priority: 0,
    is_active: false,
    created_at: daysAgo(15),
    updated_at: daysAgo(10),
  },
];

// ------------------------------------------------------------
// Store
// ------------------------------------------------------------

export const useDecisionStore = create<DecisionState>((set, get) => ({
  // List state
  approvals: [],
  activeTab: 'pending',
  searchQuery: '',
  urgencyFilter: 'all',
  stats: { pending: 0, todayProcessed: 0, avgTimeMinutes: 0, weeklyRate: 0 },
  isLoading: false,

  // Detail state
  currentApproval: null,
  timeline: [],

  // Rules state
  approvalRules: [],

  // Actions - list
  setActiveTab: (tab) => set({ activeTab: tab }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setUrgencyFilter: (filter) => set({ urgencyFilter: filter }),

  fetchApprovals: async () => {
    set({ isLoading: true });
    // Simulate API call
    await new Promise((r) => setTimeout(r, 300));
    set({
      approvals: MOCK_APPROVALS,
      stats: {
        pending: MOCK_APPROVALS.filter((a) => a.status === 'pending').length,
        todayProcessed: 3,
        avgTimeMinutes: 145,
        weeklyRate: 87,
      },
      isLoading: false,
    });
  },

  // Actions - detail
  fetchApproval: async (id) => {
    set({ isLoading: true });
    await new Promise((r) => setTimeout(r, 200));
    const approval = MOCK_APPROVALS.find((a) => a.id === id) ?? null;
    const timeline = MOCK_TIMELINE[id] ?? [
      {
        id: `t-default-${id}`,
        type: 'submit' as const,
        actor: approval?.requester ?? null,
        message: '결재 요청을 등록했습니다.',
        comment: null,
        created_at: approval?.created_at ?? now.toISOString(),
      },
    ];
    set({ currentApproval: approval, timeline, isLoading: false });
  },

  approveApproval: async (id, comment) => {
    await new Promise((r) => setTimeout(r, 300));
    set((state) => ({
      approvals: state.approvals.map((a) =>
        a.id === id ? { ...a, status: 'approved' as ApprovalStatus, decided_at: now.toISOString(), decision_comment: comment } : a,
      ),
      currentApproval:
        state.currentApproval?.id === id
          ? { ...state.currentApproval, status: 'approved' as ApprovalStatus, decided_at: now.toISOString(), decision_comment: comment }
          : state.currentApproval,
      timeline: [
        ...state.timeline,
        {
          id: `t-approve-${Date.now()}`,
          type: 'approve' as const,
          actor: MOCK_PROFILES['p3'],
          message: '승인 처리되었습니다.',
          comment: comment || null,
          created_at: now.toISOString(),
        },
      ],
    }));
  },

  rejectApproval: async (id, comment) => {
    await new Promise((r) => setTimeout(r, 300));
    set((state) => ({
      approvals: state.approvals.map((a) =>
        a.id === id ? { ...a, status: 'rejected' as ApprovalStatus, decided_at: now.toISOString(), decision_comment: comment } : a,
      ),
      currentApproval:
        state.currentApproval?.id === id
          ? { ...state.currentApproval, status: 'rejected' as ApprovalStatus, decided_at: now.toISOString(), decision_comment: comment }
          : state.currentApproval,
      timeline: [
        ...state.timeline,
        {
          id: `t-reject-${Date.now()}`,
          type: 'reject' as const,
          actor: MOCK_PROFILES['p3'],
          message: '반려 처리되었습니다.',
          comment: comment || null,
          created_at: now.toISOString(),
        },
      ],
    }));
  },

  holdApproval: async (id, comment) => {
    await new Promise((r) => setTimeout(r, 300));
    set((state) => ({
      timeline: [
        ...state.timeline,
        {
          id: `t-hold-${Date.now()}`,
          type: 'hold' as const,
          actor: MOCK_PROFILES['p3'],
          message: '보류 처리되었습니다.',
          comment: comment || null,
          created_at: now.toISOString(),
        },
      ],
    }));
  },

  // Actions - rules
  fetchRules: async () => {
    await new Promise((r) => setTimeout(r, 200));
    set({ approvalRules: MOCK_RULES });
  },

  createRule: async (rule) => {
    await new Promise((r) => setTimeout(r, 300));
    const newRule: ApprovalRule = {
      ...rule,
      id: `rule-${Date.now()}`,
      organization_id: 'org-1',
      created_at: now.toISOString(),
      updated_at: now.toISOString(),
    };
    set((state) => ({ approvalRules: [...state.approvalRules, newRule] }));
  },

  updateRule: async (id, updates) => {
    await new Promise((r) => setTimeout(r, 300));
    set((state) => ({
      approvalRules: state.approvalRules.map((r) =>
        r.id === id ? { ...r, ...updates, updated_at: now.toISOString() } : r,
      ),
    }));
  },

  deleteRule: async (id) => {
    await new Promise((r) => setTimeout(r, 200));
    set((state) => ({
      approvalRules: state.approvalRules.filter((r) => r.id !== id),
    }));
  },

  // Filtered getters
  filteredApprovals: () => {
    const { approvals, activeTab, searchQuery, urgencyFilter } = get();
    let filtered = [...approvals];

    if (activeTab !== 'all') {
      filtered = filtered.filter((a) => a.status === activeTab);
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.requester.full_name.toLowerCase().includes(q) ||
          (a.description?.toLowerCase().includes(q) ?? false),
      );
    }

    if (urgencyFilter !== 'all') {
      filtered = filtered.filter((a) => a.priority === urgencyFilter);
    }

    return filtered;
  },
}));
