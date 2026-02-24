'use client';

import { create } from 'zustand';
import type { Node, Edge, OnNodesChange, OnEdgesChange } from '@xyflow/react';
import { applyNodeChanges, applyEdgeChanges } from '@xyflow/react';
import type {
  Flow,
  Stage,
  StageConnection,
  FlowStatus,
  StageStatus,
  StageType,
  SpeedMode,
  ConnectionType,
} from '@flowmind/shared';

// ============================================================
// Mock Data
// ============================================================

const MOCK_PROFILES = [
  {
    id: 'user-1',
    full_name: '김민수',
    avatar_url: null,
    role: 'owner' as const,
  },
  {
    id: 'user-2',
    full_name: '이지은',
    avatar_url: null,
    role: 'manager' as const,
  },
  {
    id: 'user-3',
    full_name: '박준형',
    avatar_url: null,
    role: 'member' as const,
  },
  {
    id: 'user-4',
    full_name: '최서연',
    avatar_url: null,
    role: 'member' as const,
  },
];

const MOCK_STAGES: Stage[] = [
  {
    id: 'stage-1',
    flow_id: 'flow-1',
    title: '기획 검토',
    description: '프로젝트 기획안 검토 및 승인',
    stage_type: 'task',
    position_x: 100,
    position_y: 200,
    assignee_id: 'user-1',
    approver_id: 'user-2',
    team_id: null,
    deliverable: '기획 검토 보고서',
    due_date: '2026-03-05T00:00:00Z',
    duration_days: 3,
    sort_order: 0,
    status: 'completed',
    started_at: '2026-02-20T00:00:00Z',
    completed_at: '2026-02-22T00:00:00Z',
    created_at: '2026-02-18T00:00:00Z',
    updated_at: '2026-02-22T00:00:00Z',
  },
  {
    id: 'stage-2',
    flow_id: 'flow-1',
    title: '디자인 작업',
    description: 'UI/UX 디자인 작업',
    stage_type: 'task',
    position_x: 400,
    position_y: 200,
    assignee_id: 'user-3',
    approver_id: null,
    team_id: null,
    deliverable: '디자인 시안',
    due_date: '2026-03-10T00:00:00Z',
    duration_days: 5,
    sort_order: 1,
    status: 'in_progress',
    started_at: '2026-02-23T00:00:00Z',
    completed_at: null,
    created_at: '2026-02-18T00:00:00Z',
    updated_at: '2026-02-23T00:00:00Z',
  },
  {
    id: 'stage-3',
    flow_id: 'flow-1',
    title: '개발',
    description: '프론트엔드 및 백엔드 개발',
    stage_type: 'task',
    position_x: 700,
    position_y: 100,
    assignee_id: 'user-4',
    approver_id: null,
    team_id: null,
    deliverable: null,
    due_date: '2026-03-20T00:00:00Z',
    duration_days: 10,
    sort_order: 2,
    status: 'pending',
    started_at: null,
    completed_at: null,
    created_at: '2026-02-18T00:00:00Z',
    updated_at: '2026-02-18T00:00:00Z',
  },
  {
    id: 'stage-4',
    flow_id: 'flow-1',
    title: 'QA 테스트',
    description: '품질 보증 테스트',
    stage_type: 'gate',
    position_x: 700,
    position_y: 300,
    assignee_id: 'user-2',
    approver_id: 'user-1',
    team_id: null,
    deliverable: '테스트 보고서',
    due_date: '2026-03-25T00:00:00Z',
    duration_days: 5,
    sort_order: 3,
    status: 'pending',
    started_at: null,
    completed_at: null,
    created_at: '2026-02-18T00:00:00Z',
    updated_at: '2026-02-18T00:00:00Z',
  },
  {
    id: 'stage-5',
    flow_id: 'flow-1',
    title: '배포',
    description: '프로덕션 배포',
    stage_type: 'milestone',
    position_x: 1000,
    position_y: 200,
    assignee_id: 'user-1',
    approver_id: null,
    team_id: null,
    deliverable: null,
    due_date: '2026-03-28T00:00:00Z',
    duration_days: 1,
    sort_order: 4,
    status: 'pending',
    started_at: null,
    completed_at: null,
    created_at: '2026-02-18T00:00:00Z',
    updated_at: '2026-02-18T00:00:00Z',
  },
];

const MOCK_CONNECTIONS: StageConnection[] = [
  {
    id: 'conn-1',
    flow_id: 'flow-1',
    source_stage_id: 'stage-1',
    target_stage_id: 'stage-2',
    connection_type: 'sequential',
    condition: null,
    label: null,
    created_at: '2026-02-18T00:00:00Z',
  },
  {
    id: 'conn-2',
    flow_id: 'flow-1',
    source_stage_id: 'stage-2',
    target_stage_id: 'stage-3',
    connection_type: 'parallel',
    condition: null,
    label: null,
    created_at: '2026-02-18T00:00:00Z',
  },
  {
    id: 'conn-3',
    flow_id: 'flow-1',
    source_stage_id: 'stage-2',
    target_stage_id: 'stage-4',
    connection_type: 'parallel',
    condition: null,
    label: null,
    created_at: '2026-02-18T00:00:00Z',
  },
  {
    id: 'conn-4',
    flow_id: 'flow-1',
    source_stage_id: 'stage-3',
    target_stage_id: 'stage-5',
    connection_type: 'sequential',
    condition: null,
    label: null,
    created_at: '2026-02-18T00:00:00Z',
  },
  {
    id: 'conn-5',
    flow_id: 'flow-1',
    source_stage_id: 'stage-4',
    target_stage_id: 'stage-5',
    connection_type: 'sequential',
    condition: null,
    label: null,
    created_at: '2026-02-18T00:00:00Z',
  },
];

const MOCK_FLOWS: Flow[] = [
  {
    id: 'flow-1',
    organization_id: 'org-1',
    title: '신규 서비스 런칭 프로세스',
    description: '신규 서비스 런칭을 위한 전체 프로세스',
    created_by: 'user-1',
    template_id: null,
    category: 'product_launch',
    speed_mode: 'normal',
    status: 'active',
    is_template: false,
    current_version: 1,
    started_at: '2026-02-20T00:00:00Z',
    completed_at: null,
    created_at: '2026-02-18T00:00:00Z',
    updated_at: '2026-02-24T00:00:00Z',
  },
  {
    id: 'flow-2',
    organization_id: 'org-1',
    title: '마케팅 캠페인 운영',
    description: '분기별 마케팅 캠페인 운영 프로세스',
    created_by: 'user-2',
    template_id: null,
    category: 'marketing',
    speed_mode: 'express',
    status: 'active',
    is_template: false,
    current_version: 2,
    started_at: '2026-02-15T00:00:00Z',
    completed_at: null,
    created_at: '2026-02-10T00:00:00Z',
    updated_at: '2026-02-22T00:00:00Z',
  },
  {
    id: 'flow-3',
    organization_id: 'org-1',
    title: '고객 온보딩',
    description: '신규 고객 온보딩 프로세스',
    created_by: 'user-1',
    template_id: null,
    category: 'operations',
    speed_mode: 'normal',
    status: 'completed',
    is_template: false,
    current_version: 1,
    started_at: '2026-01-10T00:00:00Z',
    completed_at: '2026-02-01T00:00:00Z',
    created_at: '2026-01-05T00:00:00Z',
    updated_at: '2026-02-01T00:00:00Z',
  },
  {
    id: 'flow-4',
    organization_id: 'org-1',
    title: '내부 교육 프로그램',
    description: '신입사원 교육 프로세스',
    created_by: 'user-2',
    template_id: null,
    category: 'operations',
    speed_mode: 'normal',
    status: 'paused',
    is_template: false,
    current_version: 1,
    started_at: '2026-02-05T00:00:00Z',
    completed_at: null,
    created_at: '2026-02-01T00:00:00Z',
    updated_at: '2026-02-20T00:00:00Z',
  },
  {
    id: 'flow-5',
    organization_id: 'org-1',
    title: '제품 개발 워크플로우',
    description: '제품 개발 표준 프로세스',
    created_by: 'user-1',
    template_id: null,
    category: 'product_launch',
    speed_mode: 'normal',
    status: 'draft',
    is_template: false,
    current_version: 1,
    started_at: null,
    completed_at: null,
    created_at: '2026-02-22T00:00:00Z',
    updated_at: '2026-02-22T00:00:00Z',
  },
];

const MOCK_TEMPLATES: Flow[] = [
  {
    id: 'tmpl-1',
    organization_id: 'org-1',
    title: '제품 런칭 템플릿',
    description: '신규 제품 런칭을 위한 표준 프로세스. 기획부터 배포까지 5단계로 구성됩니다.',
    created_by: 'user-1',
    template_id: null,
    category: 'product_launch',
    speed_mode: 'normal',
    status: 'active',
    is_template: true,
    current_version: 1,
    started_at: null,
    completed_at: null,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'tmpl-2',
    organization_id: 'org-1',
    title: '마케팅 캠페인 템플릿',
    description: '마케팅 캠페인 기획에서 성과 분석까지의 전체 프로세스입니다.',
    created_by: 'user-1',
    template_id: null,
    category: 'marketing',
    speed_mode: 'express',
    status: 'active',
    is_template: true,
    current_version: 1,
    started_at: null,
    completed_at: null,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'tmpl-3',
    organization_id: 'org-1',
    title: '온보딩 프로세스 템플릿',
    description: '신규 고객 또는 팀원 온보딩을 위한 표준 프로세스입니다.',
    created_by: 'user-1',
    template_id: null,
    category: 'operations',
    speed_mode: 'normal',
    status: 'active',
    is_template: true,
    current_version: 1,
    started_at: null,
    completed_at: null,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
];

const TEMPLATE_STAGE_COUNTS: Record<string, number> = {
  'tmpl-1': 5,
  'tmpl-2': 4,
  'tmpl-3': 3,
};

// ============================================================
// Stage Node Data
// ============================================================

export interface StageNodeData {
  stage: Stage;
  stageNumber: number;
  assigneeName: string | null;
  hasApprover: boolean;
  hasChatActivity: boolean;
  deliverableCount: number;
  [key: string]: unknown;
}

// ============================================================
// Helpers: Convert between API data and React Flow
// ============================================================

function stageToNode(stage: Stage, index: number): Node<StageNodeData> {
  const assignee = MOCK_PROFILES.find((p) => p.id === stage.assignee_id);
  return {
    id: stage.id,
    type: 'stageNode',
    position: { x: stage.position_x, y: stage.position_y },
    data: {
      stage,
      stageNumber: index + 1,
      assigneeName: assignee?.full_name ?? null,
      hasApprover: !!stage.approver_id,
      hasChatActivity: Math.random() > 0.5,
      deliverableCount: stage.deliverable ? 1 : 0,
    },
  };
}

function connectionToEdge(conn: StageConnection): Edge {
  const isConditional = conn.connection_type === 'conditional';
  const sourceStage = MOCK_STAGES.find((s) => s.id === conn.source_stage_id);
  const isActive = sourceStage?.status === 'in_progress' || sourceStage?.status === 'completed';

  return {
    id: conn.id,
    source: conn.source_stage_id,
    target: conn.target_stage_id,
    type: isConditional ? 'conditionalEdge' : isActive ? 'animatedEdge' : 'normalEdge',
    label: conn.label ?? undefined,
    data: { connectionType: conn.connection_type },
  };
}

// ============================================================
// Flow Store
// ============================================================

interface FlowState {
  // Data
  flows: Flow[];
  templates: Flow[];
  currentFlow: Flow | null;
  stages: Stage[];
  connections: StageConnection[];
  profiles: typeof MOCK_PROFILES;

  // React Flow state
  nodes: Node<StageNodeData>[];
  edges: Edge[];

  // Selected
  selectedNodeId: string | null;

  // Actions: Flows
  fetchFlows: () => void;
  fetchFlow: (id: string) => void;
  createFlow: (data: {
    title: string;
    description?: string;
    speed_mode?: SpeedMode;
    category?: string;
    template_id?: string;
  }) => string;
  updateFlow: (id: string, data: Partial<Flow>) => void;
  deleteFlow: (id: string) => void;

  // Actions: Nodes/Edges
  addNode: (data: { title: string; stageType: StageType; x: number; y: number }) => void;
  updateNode: (id: string, data: Partial<Stage>) => void;
  removeNode: (id: string) => void;
  addEdge: (source: string, target: string, type?: ConnectionType) => void;
  removeEdge: (id: string) => void;

  // React Flow callbacks
  onNodesChange: OnNodesChange<Node<StageNodeData>>;
  onEdgesChange: OnEdgesChange;

  // Selection
  setSelectedNodeId: (id: string | null) => void;

  // Helpers
  getTemplateStageCount: (templateId: string) => number;
}

export const useFlowStore = create<FlowState>((set, get) => ({
  flows: [],
  templates: [],
  currentFlow: null,
  stages: [],
  connections: [],
  profiles: MOCK_PROFILES,
  nodes: [],
  edges: [],
  selectedNodeId: null,

  fetchFlows: () => {
    set({ flows: MOCK_FLOWS, templates: MOCK_TEMPLATES });
  },

  fetchFlow: (id: string) => {
    const flow = [...MOCK_FLOWS, ...MOCK_TEMPLATES].find((f) => f.id === id);
    if (!flow) return;

    const stages = MOCK_STAGES.filter((s) => s.flow_id === id);
    const connections = MOCK_CONNECTIONS.filter((c) => c.flow_id === id);
    const nodes = stages.map((s, i) => stageToNode(s, i));
    const edges = connections.map(connectionToEdge);

    set({ currentFlow: flow, stages, connections, nodes, edges, selectedNodeId: null });
  },

  createFlow: (data) => {
    const newId = `flow-${Date.now()}`;
    const newFlow: Flow = {
      id: newId,
      organization_id: 'org-1',
      title: data.title,
      description: data.description ?? null,
      created_by: 'user-1',
      template_id: data.template_id ?? null,
      category: data.category ?? null,
      speed_mode: data.speed_mode ?? 'normal',
      status: 'draft',
      is_template: false,
      current_version: 1,
      started_at: null,
      completed_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    set((state) => ({ flows: [newFlow, ...state.flows] }));
    return newId;
  },

  updateFlow: (id, data) => {
    set((state) => ({
      flows: state.flows.map((f) => (f.id === id ? { ...f, ...data } : f)),
      currentFlow:
        state.currentFlow?.id === id ? { ...state.currentFlow, ...data } : state.currentFlow,
    }));
  },

  deleteFlow: (id) => {
    set((state) => ({
      flows: state.flows.filter((f) => f.id !== id),
      currentFlow: state.currentFlow?.id === id ? null : state.currentFlow,
    }));
  },

  addNode: ({ title, stageType, x, y }) => {
    const flowId = get().currentFlow?.id;
    if (!flowId) return;

    const newStage: Stage = {
      id: `stage-${Date.now()}`,
      flow_id: flowId,
      title,
      description: null,
      stage_type: stageType,
      position_x: x,
      position_y: y,
      assignee_id: null,
      approver_id: null,
      team_id: null,
      deliverable: null,
      due_date: null,
      duration_days: null,
      sort_order: get().stages.length,
      status: 'pending',
      started_at: null,
      completed_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const newNode = stageToNode(newStage, get().stages.length);

    set((state) => ({
      stages: [...state.stages, newStage],
      nodes: [...state.nodes, newNode],
    }));
  },

  updateNode: (id, data) => {
    set((state) => {
      const stages = state.stages.map((s) => (s.id === id ? { ...s, ...data } : s));
      const nodes = stages.map((s, i) => {
        const existing = state.nodes.find((n) => n.id === s.id);
        const node = stageToNode(s, i);
        if (existing) {
          node.position = existing.position;
        }
        return node;
      });
      return { stages, nodes };
    });
  },

  removeNode: (id) => {
    set((state) => ({
      stages: state.stages.filter((s) => s.id !== id),
      nodes: state.nodes.filter((n) => n.id !== id),
      edges: state.edges.filter((e) => e.source !== id && e.target !== id),
      connections: state.connections.filter(
        (c) => c.source_stage_id !== id && c.target_stage_id !== id,
      ),
      selectedNodeId: state.selectedNodeId === id ? null : state.selectedNodeId,
    }));
  },

  addEdge: (source, target, type = 'sequential') => {
    const flowId = get().currentFlow?.id;
    if (!flowId) return;

    const exists = get().connections.some(
      (c) => c.source_stage_id === source && c.target_stage_id === target,
    );
    if (exists) return;

    const newConn: StageConnection = {
      id: `conn-${Date.now()}`,
      flow_id: flowId,
      source_stage_id: source,
      target_stage_id: target,
      connection_type: type,
      condition: null,
      label: null,
      created_at: new Date().toISOString(),
    };

    const newEdge = connectionToEdge(newConn);

    set((state) => ({
      connections: [...state.connections, newConn],
      edges: [...state.edges, newEdge],
    }));
  },

  removeEdge: (id) => {
    set((state) => ({
      connections: state.connections.filter((c) => c.id !== id),
      edges: state.edges.filter((e) => e.id !== id),
    }));
  },

  onNodesChange: (changes) => {
    set((state) => ({
      nodes: applyNodeChanges(changes, state.nodes),
    }));
  },

  onEdgesChange: (changes) => {
    set((state) => ({
      edges: applyEdgeChanges(changes, state.edges),
    }));
  },

  setSelectedNodeId: (id) => {
    set({ selectedNodeId: id });
  },

  getTemplateStageCount: (templateId) => {
    return TEMPLATE_STAGE_COUNTS[templateId] ?? 0;
  },
}));
