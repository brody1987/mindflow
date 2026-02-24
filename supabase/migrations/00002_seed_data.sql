-- FlowMind Seed Data
-- Migration: 00002_seed_data
-- Description: Default flow templates with stages and connections

-- ============================================================
-- Schema Enhancements (missing from initial migration)
-- ============================================================

-- Add ON DELETE SET NULL for flows.created_by and flows.template_id
ALTER TABLE flows DROP CONSTRAINT IF EXISTS flows_created_by_fkey;
ALTER TABLE flows ADD CONSTRAINT flows_created_by_fkey
  FOREIGN KEY (created_by) REFERENCES profiles(id) ON DELETE SET NULL;

ALTER TABLE flows DROP CONSTRAINT IF EXISTS flows_template_id_fkey;
ALTER TABLE flows ADD CONSTRAINT flows_template_id_fkey
  FOREIGN KEY (template_id) REFERENCES flows(id) ON DELETE SET NULL;

-- Add ON DELETE SET NULL for profiles.organization_id
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_organization_id_fkey;
ALTER TABLE profiles ADD CONSTRAINT profiles_organization_id_fkey
  FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE SET NULL;

-- Add ON DELETE SET NULL for stages assignee/approver references
ALTER TABLE stages DROP CONSTRAINT IF EXISTS stages_assignee_id_fkey;
ALTER TABLE stages ADD CONSTRAINT stages_assignee_id_fkey
  FOREIGN KEY (assignee_id) REFERENCES profiles(id) ON DELETE SET NULL;

ALTER TABLE stages DROP CONSTRAINT IF EXISTS stages_approver_id_fkey;
ALTER TABLE stages ADD CONSTRAINT stages_approver_id_fkey
  FOREIGN KEY (approver_id) REFERENCES profiles(id) ON DELETE SET NULL;

ALTER TABLE stages DROP CONSTRAINT IF EXISTS stages_team_id_fkey;
ALTER TABLE stages ADD CONSTRAINT stages_team_id_fkey
  FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE SET NULL;

-- Additional useful indexes
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks (due_date) WHERE due_date IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_tasks_created_by ON tasks (created_by);
CREATE INDEX IF NOT EXISTS idx_flows_created_by ON flows (created_by);
CREATE INDEX IF NOT EXISTS idx_approvals_requested_by ON approvals (requested_by);
CREATE INDEX IF NOT EXISTS idx_messages_parent ON messages (parent_id) WHERE parent_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications (created_at);
CREATE INDEX IF NOT EXISTS idx_stages_due_date ON stages (due_date) WHERE due_date IS NOT NULL;

-- ============================================================
-- Seed: Default Flow Templates
-- ============================================================

-- We use a dedicated system org UUID for templates (all-zero org).
-- Templates with is_template=true are visible to all orgs via the template catalog.

-- Template 1: 신상품 런칭 (New Product Launch) - 8 stages
INSERT INTO flows (id, organization_id, title, description, created_by, category, status, is_template, current_version, created_at, updated_at)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000000',
  '신상품 런칭',
  '신상품 기획부터 출시까지의 전체 프로세스를 관리하는 워크플로우 템플릿입니다. 시장 조사, 제품 개발, 마케팅 준비, 출시를 단계별로 진행합니다.',
  NULL,
  'product_launch',
  'active',
  true,
  1,
  now(),
  now()
);

-- Stages for Template 1
INSERT INTO stages (id, flow_id, title, description, stage_type, position_x, position_y, sort_order, status) VALUES
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '시장 조사', '타겟 시장 분석 및 경쟁사 조사를 수행합니다.', 'task', 0, 0, 1, 'pending'),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', '제품 기획서 작성', '제품 요구사항 정의 및 기획서를 작성합니다.', 'task', 250, 0, 2, 'pending'),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', '기획 승인', '경영진의 제품 기획 승인을 받습니다.', 'gate', 500, 0, 3, 'pending'),
  ('10000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', '제품 개발', '제품 설계 및 프로토타입을 개발합니다.', 'task', 750, 0, 4, 'pending'),
  ('10000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', '품질 테스트', '제품 품질 테스트 및 사용자 피드백을 수집합니다.', 'task', 1000, 0, 5, 'pending'),
  ('10000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000001', '마케팅 전략 수립', '출시 마케팅 캠페인 및 채널 전략을 수립합니다.', 'task', 1250, 0, 6, 'pending'),
  ('10000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000001', '런칭 준비', '출시 일정 확정, 재고 확보, 유통 채널을 준비합니다.', 'task', 1500, 0, 7, 'pending'),
  ('10000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000001', '제품 출시', '공식 출시 및 런칭 이벤트를 진행합니다.', 'milestone', 1750, 0, 8, 'pending');

-- Connections for Template 1
INSERT INTO stage_connections (flow_id, source_stage_id, target_stage_id, connection_type, label) VALUES
  ('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000002', 'sequential', NULL),
  ('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000003', 'sequential', NULL),
  ('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000004', 'sequential', '승인'),
  ('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000005', 'sequential', NULL),
  ('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000006', 'sequential', NULL),
  ('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000007', 'sequential', NULL),
  ('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000007', '10000000-0000-0000-0000-000000000008', 'sequential', NULL);


-- Template 2: 마케팅 캠페인 (Marketing Campaign) - 6 stages
INSERT INTO flows (id, organization_id, title, description, created_by, category, status, is_template, current_version, created_at, updated_at)
VALUES (
  '00000000-0000-0000-0000-000000000002',
  '00000000-0000-0000-0000-000000000000',
  '마케팅 캠페인',
  '마케팅 캠페인의 기획, 제작, 집행, 성과 분석까지의 전체 프로세스입니다. 디지털/오프라인 캠페인 모두에 활용할 수 있습니다.',
  NULL,
  'marketing',
  'active',
  true,
  1,
  now(),
  now()
);

INSERT INTO stages (id, flow_id, title, description, stage_type, position_x, position_y, sort_order, status) VALUES
  ('10000000-0000-0000-0000-000000000101', '00000000-0000-0000-0000-000000000002', '캠페인 기획', '캠페인 목표, 타겟 고객, KPI를 정의합니다.', 'task', 0, 0, 1, 'pending'),
  ('10000000-0000-0000-0000-000000000102', '00000000-0000-0000-0000-000000000002', '콘텐츠 제작', '광고 소재, 카피, 디자인 등 캠페인 콘텐츠를 제작합니다.', 'task', 250, 0, 2, 'pending'),
  ('10000000-0000-0000-0000-000000000103', '00000000-0000-0000-0000-000000000002', '예산 승인', '캠페인 예산 및 집행 계획에 대한 승인을 받습니다.', 'gate', 500, 0, 3, 'pending'),
  ('10000000-0000-0000-0000-000000000104', '00000000-0000-0000-0000-000000000002', '캠페인 집행', '승인된 계획에 따라 캠페인을 실행합니다.', 'task', 750, 0, 4, 'pending'),
  ('10000000-0000-0000-0000-000000000105', '00000000-0000-0000-0000-000000000002', '성과 모니터링', '캠페인 실시간 성과를 모니터링하고 최적화합니다.', 'task', 1000, 0, 5, 'pending'),
  ('10000000-0000-0000-0000-000000000106', '00000000-0000-0000-0000-000000000002', '결과 보고', '캠페인 최종 성과를 분석하고 보고서를 작성합니다.', 'milestone', 1250, 0, 6, 'pending');

INSERT INTO stage_connections (flow_id, source_stage_id, target_stage_id, connection_type, label) VALUES
  ('00000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000101', '10000000-0000-0000-0000-000000000102', 'sequential', NULL),
  ('00000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000102', '10000000-0000-0000-0000-000000000103', 'sequential', NULL),
  ('00000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000103', '10000000-0000-0000-0000-000000000104', 'sequential', '승인'),
  ('00000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000104', '10000000-0000-0000-0000-000000000105', 'sequential', NULL),
  ('00000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000105', '10000000-0000-0000-0000-000000000106', 'sequential', NULL);


-- Template 3: 채용 프로세스 (Hiring Process) - 7 stages
INSERT INTO flows (id, organization_id, title, description, created_by, category, status, is_template, current_version, created_at, updated_at)
VALUES (
  '00000000-0000-0000-0000-000000000003',
  '00000000-0000-0000-0000-000000000000',
  '채용 프로세스',
  '채용 공고 작성부터 최종 입사까지의 전체 채용 워크플로우입니다. 서류 심사, 면접, 최종 결정 단계를 포함합니다.',
  NULL,
  'operations',
  'active',
  true,
  1,
  now(),
  now()
);

INSERT INTO stages (id, flow_id, title, description, stage_type, position_x, position_y, sort_order, status) VALUES
  ('10000000-0000-0000-0000-000000000201', '00000000-0000-0000-0000-000000000003', '채용 공고 작성', '직무 기술서 작성 및 채용 공고를 게시합니다.', 'task', 0, 0, 1, 'pending'),
  ('10000000-0000-0000-0000-000000000202', '00000000-0000-0000-0000-000000000003', '서류 심사', '접수된 지원서를 검토하고 적합한 후보자를 선별합니다.', 'task', 250, 0, 2, 'pending'),
  ('10000000-0000-0000-0000-000000000203', '00000000-0000-0000-0000-000000000003', '1차 면접', '실무 면접을 진행합니다.', 'task', 500, 0, 3, 'pending'),
  ('10000000-0000-0000-0000-000000000204', '00000000-0000-0000-0000-000000000003', '2차 면접', '임원 면접 또는 컬처핏 면접을 진행합니다.', 'task', 750, 0, 4, 'pending'),
  ('10000000-0000-0000-0000-000000000205', '00000000-0000-0000-0000-000000000003', '최종 결정', '채용 여부를 최종 결정합니다.', 'gate', 1000, 0, 5, 'pending'),
  ('10000000-0000-0000-0000-000000000206', '00000000-0000-0000-0000-000000000003', '오퍼 발송', '합격자에게 처우 조건 및 입사 제안서를 발송합니다.', 'task', 1250, 0, 6, 'pending'),
  ('10000000-0000-0000-0000-000000000207', '00000000-0000-0000-0000-000000000003', '입사 온보딩', '신규 입사자 온보딩 프로세스를 진행합니다.', 'milestone', 1500, 0, 7, 'pending');

INSERT INTO stage_connections (flow_id, source_stage_id, target_stage_id, connection_type, label) VALUES
  ('00000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000201', '10000000-0000-0000-0000-000000000202', 'sequential', NULL),
  ('00000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000202', '10000000-0000-0000-0000-000000000203', 'sequential', NULL),
  ('00000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000203', '10000000-0000-0000-0000-000000000204', 'sequential', NULL),
  ('00000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000204', '10000000-0000-0000-0000-000000000205', 'sequential', NULL),
  ('00000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000205', '10000000-0000-0000-0000-000000000206', 'sequential', '합격'),
  ('00000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000206', '10000000-0000-0000-0000-000000000207', 'sequential', NULL);


-- Template 4: 고객 제안 처리 (Customer Proposal) - 5 stages
INSERT INTO flows (id, organization_id, title, description, created_by, category, status, is_template, current_version, created_at, updated_at)
VALUES (
  '00000000-0000-0000-0000-000000000004',
  '00000000-0000-0000-0000-000000000000',
  '고객 제안 처리',
  '고객 요청 접수부터 제안서 작성, 견적 승인, 계약 체결까지의 영업 프로세스입니다.',
  NULL,
  'operations',
  'active',
  true,
  1,
  now(),
  now()
);

INSERT INTO stages (id, flow_id, title, description, stage_type, position_x, position_y, sort_order, status) VALUES
  ('10000000-0000-0000-0000-000000000301', '00000000-0000-0000-0000-000000000004', '고객 요구사항 접수', '고객의 요구사항을 접수하고 분석합니다.', 'task', 0, 0, 1, 'pending'),
  ('10000000-0000-0000-0000-000000000302', '00000000-0000-0000-0000-000000000004', '제안서 작성', '고객 요구에 맞는 제안서 및 견적서를 작성합니다.', 'task', 250, 0, 2, 'pending'),
  ('10000000-0000-0000-0000-000000000303', '00000000-0000-0000-0000-000000000004', '내부 검토 및 승인', '제안서 내용과 견적에 대한 내부 승인을 받습니다.', 'gate', 500, 0, 3, 'pending'),
  ('10000000-0000-0000-0000-000000000304', '00000000-0000-0000-0000-000000000004', '고객 프레젠테이션', '고객에게 제안서를 발표하고 피드백을 수집합니다.', 'task', 750, 0, 4, 'pending'),
  ('10000000-0000-0000-0000-000000000305', '00000000-0000-0000-0000-000000000004', '계약 체결', '최종 계약 조건을 협의하고 계약을 체결합니다.', 'milestone', 1000, 0, 5, 'pending');

INSERT INTO stage_connections (flow_id, source_stage_id, target_stage_id, connection_type, label) VALUES
  ('00000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000301', '10000000-0000-0000-0000-000000000302', 'sequential', NULL),
  ('00000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000302', '10000000-0000-0000-0000-000000000303', 'sequential', NULL),
  ('00000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000303', '10000000-0000-0000-0000-000000000304', 'sequential', '승인'),
  ('00000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000304', '10000000-0000-0000-0000-000000000305', 'sequential', NULL);


-- Template 5: 월간 보고서 (Monthly Report) - 4 stages
INSERT INTO flows (id, organization_id, title, description, created_by, category, status, is_template, current_version, created_at, updated_at)
VALUES (
  '00000000-0000-0000-0000-000000000005',
  '00000000-0000-0000-0000-000000000000',
  '월간 보고서',
  '월간 실적 데이터 수집, 분석, 보고서 작성, 경영진 보고까지의 정기 보고 프로세스입니다.',
  NULL,
  'operations',
  'active',
  true,
  1,
  now(),
  now()
);

INSERT INTO stages (id, flow_id, title, description, stage_type, position_x, position_y, sort_order, status) VALUES
  ('10000000-0000-0000-0000-000000000401', '00000000-0000-0000-0000-000000000005', '데이터 수집', '각 부서별 월간 실적 데이터를 수집합니다.', 'task', 0, 0, 1, 'pending'),
  ('10000000-0000-0000-0000-000000000402', '00000000-0000-0000-0000-000000000005', '데이터 분석 및 보고서 작성', '수집된 데이터를 분석하고 보고서를 작성합니다.', 'task', 250, 0, 2, 'pending'),
  ('10000000-0000-0000-0000-000000000403', '00000000-0000-0000-0000-000000000005', '보고서 검토', '팀장/부서장의 보고서 검토 및 승인을 받습니다.', 'gate', 500, 0, 3, 'pending'),
  ('10000000-0000-0000-0000-000000000404', '00000000-0000-0000-0000-000000000005', '경영진 보고', '경영진에게 최종 보고서를 제출하고 발표합니다.', 'milestone', 750, 0, 4, 'pending');

INSERT INTO stage_connections (flow_id, source_stage_id, target_stage_id, connection_type, label) VALUES
  ('00000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000401', '10000000-0000-0000-0000-000000000402', 'sequential', NULL),
  ('00000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000402', '10000000-0000-0000-0000-000000000403', 'sequential', NULL),
  ('00000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000403', '10000000-0000-0000-0000-000000000404', 'sequential', '승인');
