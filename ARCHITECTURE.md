# FlowMind Architecture

## 1. System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client Layer                              │
│  ┌──────────────────┐  ┌──────────────────┐                     │
│  │  Next.js (Vercel) │  │ React Native App │                     │
│  │  shadcn/ui + TW   │  │  (Future Phase)  │                     │
│  └────────┬─────────┘  └────────┬─────────┘                     │
└───────────┼──────────────────────┼──────────────────────────────┘
            │ HTTPS                │ HTTPS
            ▼                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                       API Gateway                                │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              NestJS Backend (Railway)                      │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐    │   │
│  │  │ FlowMap  │ │ Context  │ │ Clear    │ │ Decision │    │   │
│  │  │ Module   │ │ Chat Mod │ │ Score Mod│ │ Flow Mod │    │   │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘    │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐                 │   │
│  │  │ Auth     │ │ Org      │ │ Notif    │                 │   │
│  │  │ Module   │ │ Module   │ │ Module   │                 │   │
│  │  └──────────┘ └──────────┘ └──────────┘                 │   │
│  └──────────────────────────────────────────────────────────┘   │
└──────────┬──────────────────┬───────────────────────────────────┘
           │                  │
           ▼                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Data Layer (Supabase)                        │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐            │
│  │  PostgreSQL   │ │  Supabase    │ │  Supabase    │            │
│  │  Database     │ │  Auth        │ │  Storage     │            │
│  └──────────────┘ └──────────────┘ └──────────────┘            │
│  ┌──────────────┐ ┌──────────────┐                              │
│  │  Supabase    │ │  Edge        │                              │
│  │  Realtime    │ │  Functions   │                              │
│  └──────────────┘ └──────────────┘                              │
└─────────────────────────────────────────────────────────────────┘
```

### Interaction Patterns

1. **Next.js Frontend (Vercel)**
   - Server Components fetch data via NestJS REST API
   - Client Components use React Query for data fetching and caching
   - Supabase Realtime client for live updates (task status, chat messages)
   - Supabase Auth client for session management (JWT tokens)
   - React Flow for FlowMap visualization

2. **NestJS Backend (Railway)**
   - Stateless REST API with JWT validation via Supabase Auth
   - Modules organized by domain (FlowMap, ContextChat, ClearScore, DecisionFlow)
   - Supabase JS client for database operations
   - WebSocket gateway for server-push events (notifications, alerts)
   - Guards for role-based access control (RBAC)

3. **Supabase**
   - PostgreSQL: Primary data store with Row Level Security (RLS)
   - Auth: User registration, login, JWT issuance, OAuth providers
   - Realtime: Postgres Changes broadcast for live UI updates
   - Storage: File attachments (documents, images, meeting recordings)
   - Edge Functions: Webhook handlers, scheduled jobs (report generation)

---

## 2. Database Schema

### 2.1 Core Module

#### `organizations`
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | Organization ID |
| name | varchar(255) | NOT NULL | Organization name |
| slug | varchar(100) | UNIQUE, NOT NULL | URL-friendly identifier |
| logo_url | text | | Organization logo |
| plan | varchar(20) | NOT NULL, DEFAULT 'free' | Subscription plan: free, starter, growth, scale |
| max_members | integer | NOT NULL, DEFAULT 5 | Max members for current plan |
| settings | jsonb | DEFAULT '{}' | Organization-level settings |
| created_at | timestamptz | DEFAULT now() | |
| updated_at | timestamptz | DEFAULT now() | |

**Indexes:** `idx_organizations_slug` (slug)

#### `profiles`
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PK, REFERENCES auth.users(id) ON DELETE CASCADE | Supabase Auth user ID |
| organization_id | uuid | FK → organizations(id) | Current organization |
| email | varchar(255) | NOT NULL | |
| full_name | varchar(255) | NOT NULL | |
| display_name | varchar(100) | | |
| avatar_url | text | | |
| role | varchar(20) | NOT NULL, DEFAULT 'member' | org-level role: owner, admin, manager, member |
| job_title | varchar(255) | | |
| phone | varchar(50) | | |
| is_active | boolean | DEFAULT true | Soft-delete flag |
| last_seen_at | timestamptz | | |
| created_at | timestamptz | DEFAULT now() | |
| updated_at | timestamptz | DEFAULT now() | |

**Indexes:** `idx_profiles_org` (organization_id), `idx_profiles_email` (email)

#### `teams`
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | |
| organization_id | uuid | FK → organizations(id) ON DELETE CASCADE | |
| name | varchar(255) | NOT NULL | |
| description | text | | |
| color | varchar(7) | | Hex color for UI |
| created_at | timestamptz | DEFAULT now() | |
| updated_at | timestamptz | DEFAULT now() | |

**Indexes:** `idx_teams_org` (organization_id)

#### `team_members`
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | |
| team_id | uuid | FK → teams(id) ON DELETE CASCADE | |
| profile_id | uuid | FK → profiles(id) ON DELETE CASCADE | |
| role | varchar(20) | NOT NULL, DEFAULT 'member' | team-level role: leader, member |
| joined_at | timestamptz | DEFAULT now() | |

**Unique:** (team_id, profile_id)
**Indexes:** `idx_team_members_team` (team_id), `idx_team_members_profile` (profile_id)

#### `invitations`
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | |
| organization_id | uuid | FK → organizations(id) ON DELETE CASCADE | |
| email | varchar(255) | NOT NULL | Invited email |
| role | varchar(20) | NOT NULL, DEFAULT 'member' | Role to assign on accept |
| invited_by | uuid | FK → profiles(id) | |
| token | varchar(255) | UNIQUE, NOT NULL | Invite token |
| status | varchar(20) | DEFAULT 'pending' | pending, accepted, expired, revoked |
| expires_at | timestamptz | NOT NULL | |
| created_at | timestamptz | DEFAULT now() | |

**Indexes:** `idx_invitations_token` (token), `idx_invitations_org_email` (organization_id, email)

---

### 2.2 FlowMap Module

#### `flows`
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | |
| organization_id | uuid | FK → organizations(id) ON DELETE CASCADE | |
| title | varchar(255) | NOT NULL | |
| description | text | | |
| created_by | uuid | FK → profiles(id) | |
| template_id | uuid | FK → flows(id) | Source template flow |
| category | varchar(50) | | e.g., marketing, product_launch, operations |
| speed_mode | varchar(20) | DEFAULT 'normal' | express, normal (급행/완행) |
| status | varchar(20) | NOT NULL, DEFAULT 'draft' | draft, active, paused, completed, archived |
| is_template | boolean | DEFAULT false | Whether this is a reusable template |
| current_version | integer | DEFAULT 1 | |
| started_at | timestamptz | | |
| completed_at | timestamptz | | |
| created_at | timestamptz | DEFAULT now() | |
| updated_at | timestamptz | DEFAULT now() | |

**Indexes:** `idx_flows_org` (organization_id), `idx_flows_status` (organization_id, status), `idx_flows_template` (is_template) WHERE is_template = true

#### `flow_versions`
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | |
| flow_id | uuid | FK → flows(id) ON DELETE CASCADE | |
| version_number | integer | NOT NULL | |
| snapshot | jsonb | NOT NULL | Full flow graph snapshot |
| change_summary | text | | What changed |
| created_by | uuid | FK → profiles(id) | |
| created_at | timestamptz | DEFAULT now() | |

**Unique:** (flow_id, version_number)
**Indexes:** `idx_flow_versions_flow` (flow_id)

#### `stages`
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | |
| flow_id | uuid | FK → flows(id) ON DELETE CASCADE | |
| title | varchar(255) | NOT NULL | Stage name |
| description | text | | |
| stage_type | varchar(30) | NOT NULL, DEFAULT 'task' | task, gate, fork, join, milestone |
| position_x | float | NOT NULL, DEFAULT 0 | Canvas X position |
| position_y | float | NOT NULL, DEFAULT 0 | Canvas Y position |
| assignee_id | uuid | FK → profiles(id) | Primary assignee |
| approver_id | uuid | FK → profiles(id) | Approval gatekeeper |
| team_id | uuid | FK → teams(id) | Assigned team |
| deliverable | text | | Expected output description |
| due_date | timestamptz | | |
| duration_days | integer | | Estimated duration |
| sort_order | integer | DEFAULT 0 | Ordering within flow |
| status | varchar(20) | DEFAULT 'pending' | pending, in_progress, completed, skipped, blocked |
| started_at | timestamptz | | |
| completed_at | timestamptz | | |
| created_at | timestamptz | DEFAULT now() | |
| updated_at | timestamptz | DEFAULT now() | |

**Indexes:** `idx_stages_flow` (flow_id), `idx_stages_assignee` (assignee_id), `idx_stages_status` (flow_id, status)

#### `stage_connections`
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | |
| flow_id | uuid | FK → flows(id) ON DELETE CASCADE | |
| source_stage_id | uuid | FK → stages(id) ON DELETE CASCADE | |
| target_stage_id | uuid | FK → stages(id) ON DELETE CASCADE | |
| connection_type | varchar(20) | DEFAULT 'sequential' | sequential, conditional, parallel |
| condition | jsonb | | Condition expression for conditional edges |
| label | varchar(100) | | Edge label |
| created_at | timestamptz | DEFAULT now() | |

**Unique:** (source_stage_id, target_stage_id)
**Indexes:** `idx_stage_connections_flow` (flow_id), `idx_stage_connections_source` (source_stage_id), `idx_stage_connections_target` (target_stage_id)

#### `tasks`
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | |
| stage_id | uuid | FK → stages(id) ON DELETE CASCADE | |
| flow_id | uuid | FK → flows(id) ON DELETE CASCADE | Denormalized for queries |
| organization_id | uuid | FK → organizations(id) ON DELETE CASCADE | Denormalized for queries |
| title | varchar(255) | NOT NULL | |
| description | text | | |
| priority | varchar(10) | DEFAULT 'medium' | low, medium, high, urgent |
| status | varchar(20) | DEFAULT 'todo' | todo, in_progress, in_review, done, cancelled |
| created_by | uuid | FK → profiles(id) | |
| due_date | timestamptz | | |
| completed_at | timestamptz | | |
| metadata | jsonb | DEFAULT '{}' | Extensible metadata |
| created_at | timestamptz | DEFAULT now() | |
| updated_at | timestamptz | DEFAULT now() | |

**Indexes:** `idx_tasks_stage` (stage_id), `idx_tasks_flow` (flow_id), `idx_tasks_org_status` (organization_id, status)

#### `task_assignments`
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | |
| task_id | uuid | FK → tasks(id) ON DELETE CASCADE | |
| profile_id | uuid | FK → profiles(id) ON DELETE CASCADE | |
| assigned_by | uuid | FK → profiles(id) | |
| role | varchar(20) | DEFAULT 'assignee' | assignee, reviewer, observer |
| assigned_at | timestamptz | DEFAULT now() | |

**Unique:** (task_id, profile_id)
**Indexes:** `idx_task_assignments_task` (task_id), `idx_task_assignments_profile` (profile_id)

---

### 2.3 ContextChat Module

#### `message_threads`
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | |
| organization_id | uuid | FK → organizations(id) ON DELETE CASCADE | |
| thread_type | varchar(20) | NOT NULL | task, stage, flow, direct, group |
| reference_id | uuid | | Polymorphic: task_id, stage_id, or flow_id |
| title | varchar(255) | | |
| created_by | uuid | FK → profiles(id) | |
| is_archived | boolean | DEFAULT false | |
| created_at | timestamptz | DEFAULT now() | |
| updated_at | timestamptz | DEFAULT now() | |

**Indexes:** `idx_threads_org` (organization_id), `idx_threads_reference` (thread_type, reference_id)

#### `messages`
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | |
| thread_id | uuid | FK → message_threads(id) ON DELETE CASCADE | |
| sender_id | uuid | FK → profiles(id) | |
| content | text | NOT NULL | Message body (supports markdown) |
| message_type | varchar(20) | DEFAULT 'text' | text, system, ai_summary |
| parent_id | uuid | FK → messages(id) | Reply-to message |
| mentions | jsonb | DEFAULT '[]' | Array of {type, id} mentions |
| is_edited | boolean | DEFAULT false | |
| read_by | jsonb | DEFAULT '[]' | Array of {profile_id, read_at} |
| response_deadline | timestamptz | | Required response by this time |
| created_at | timestamptz | DEFAULT now() | |
| updated_at | timestamptz | DEFAULT now() | |

**Indexes:** `idx_messages_thread` (thread_id, created_at), `idx_messages_sender` (sender_id)

#### `decision_pins`
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | |
| message_id | uuid | FK → messages(id) ON DELETE CASCADE | Pinned message |
| thread_id | uuid | FK → message_threads(id) ON DELETE CASCADE | |
| pinned_by | uuid | FK → profiles(id) | |
| summary | text | | Decision summary |
| pin_type | varchar(20) | DEFAULT 'decision' | decision, action_item, reference |
| created_at | timestamptz | DEFAULT now() | |

**Indexes:** `idx_decision_pins_thread` (thread_id)

#### `file_attachments`
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | |
| organization_id | uuid | FK → organizations(id) ON DELETE CASCADE | |
| message_id | uuid | FK → messages(id) ON DELETE SET NULL | Attached to message |
| task_id | uuid | FK → tasks(id) ON DELETE SET NULL | Attached to task |
| uploaded_by | uuid | FK → profiles(id) | |
| file_name | varchar(255) | NOT NULL | |
| file_size | bigint | NOT NULL | Bytes |
| mime_type | varchar(100) | NOT NULL | |
| storage_path | text | NOT NULL | Supabase Storage path |
| created_at | timestamptz | DEFAULT now() | |

**Indexes:** `idx_attachments_message` (message_id), `idx_attachments_task` (task_id)

---

### 2.4 ClearScore Module

#### `performance_metrics`
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | |
| organization_id | uuid | FK → organizations(id) ON DELETE CASCADE | |
| profile_id | uuid | FK → profiles(id) ON DELETE CASCADE | |
| period_start | date | NOT NULL | Metric period start |
| period_end | date | NOT NULL | Metric period end |
| metric_type | varchar(30) | NOT NULL | task_completion, deadline_adherence, response_time, process_contribution, exception_handling |
| value | numeric(10,4) | NOT NULL | Metric value (rate, seconds, count) |
| metadata | jsonb | DEFAULT '{}' | Additional context |
| created_at | timestamptz | DEFAULT now() | |

**Unique:** (profile_id, period_start, period_end, metric_type)
**Indexes:** `idx_metrics_profile_period` (profile_id, period_start, period_end), `idx_metrics_org` (organization_id, period_start)

#### `performance_reports`
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | |
| organization_id | uuid | FK → organizations(id) ON DELETE CASCADE | |
| profile_id | uuid | FK → profiles(id) ON DELETE CASCADE | Target of the report |
| report_type | varchar(20) | NOT NULL | weekly, monthly |
| period_start | date | NOT NULL | |
| period_end | date | NOT NULL | |
| data | jsonb | NOT NULL | Full report data (scores, charts, comparisons) |
| is_anonymized | boolean | DEFAULT false | |
| generated_at | timestamptz | DEFAULT now() | |
| viewed_at | timestamptz | | |

**Indexes:** `idx_reports_profile` (profile_id, period_start), `idx_reports_org` (organization_id, report_type, period_start)

---

### 2.5 DecisionFlow Module

#### `approval_lines`
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | |
| organization_id | uuid | FK → organizations(id) ON DELETE CASCADE | |
| name | varchar(255) | NOT NULL | Approval line name |
| description | text | | |
| steps | jsonb | NOT NULL | Ordered array of {approver_id, role, order} |
| is_default | boolean | DEFAULT false | Default approval line for org |
| created_by | uuid | FK → profiles(id) | |
| created_at | timestamptz | DEFAULT now() | |
| updated_at | timestamptz | DEFAULT now() | |

**Indexes:** `idx_approval_lines_org` (organization_id)

#### `approvals`
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | |
| organization_id | uuid | FK → organizations(id) ON DELETE CASCADE | |
| approval_line_id | uuid | FK → approval_lines(id) | |
| stage_id | uuid | FK → stages(id) ON DELETE CASCADE | Stage requiring approval |
| requested_by | uuid | FK → profiles(id) | |
| current_step | integer | DEFAULT 0 | Current step index in approval line |
| status | varchar(20) | DEFAULT 'pending' | pending, approved, rejected, escalated, cancelled |
| title | varchar(255) | NOT NULL | |
| description | text | | |
| decided_at | timestamptz | | |
| decided_by | uuid | FK → profiles(id) | |
| decision_comment | text | | |
| created_at | timestamptz | DEFAULT now() | |
| updated_at | timestamptz | DEFAULT now() | |

**Indexes:** `idx_approvals_stage` (stage_id), `idx_approvals_status` (organization_id, status)

#### `approval_rules`
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | |
| organization_id | uuid | FK → organizations(id) ON DELETE CASCADE | |
| name | varchar(255) | NOT NULL | |
| condition | jsonb | NOT NULL | Rule condition (e.g., {field: "amount", op: "lte", value: 500000}) |
| action | varchar(20) | NOT NULL | auto_approve, skip_step, escalate |
| approval_line_id | uuid | FK → approval_lines(id) | Applicable approval line |
| priority | integer | DEFAULT 0 | Rule evaluation order |
| is_active | boolean | DEFAULT true | |
| created_at | timestamptz | DEFAULT now() | |
| updated_at | timestamptz | DEFAULT now() | |

**Indexes:** `idx_approval_rules_org` (organization_id, is_active)

#### `escalations`
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | |
| approval_id | uuid | FK → approvals(id) ON DELETE CASCADE | |
| from_profile_id | uuid | FK → profiles(id) | Original approver |
| to_profile_id | uuid | FK → profiles(id) | Escalated to |
| reason | varchar(20) | NOT NULL | timeout, manual, rule |
| timeout_hours | integer | | Hours before auto-escalation triggered |
| escalated_at | timestamptz | DEFAULT now() | |

**Indexes:** `idx_escalations_approval` (approval_id)

---

### 2.6 System Module

#### `notifications`
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | |
| organization_id | uuid | FK → organizations(id) ON DELETE CASCADE | |
| recipient_id | uuid | FK → profiles(id) ON DELETE CASCADE | |
| type | varchar(50) | NOT NULL | task_assigned, approval_requested, stage_completed, deadline_warning, delay_alert, mention, etc. |
| title | varchar(255) | NOT NULL | |
| body | text | | |
| reference_type | varchar(30) | | task, stage, flow, approval, message |
| reference_id | uuid | | ID of the referenced entity |
| is_read | boolean | DEFAULT false | |
| read_at | timestamptz | | |
| created_at | timestamptz | DEFAULT now() | |

**Indexes:** `idx_notifications_recipient` (recipient_id, is_read, created_at), `idx_notifications_org` (organization_id)

#### `activity_logs`
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | |
| organization_id | uuid | FK → organizations(id) ON DELETE CASCADE | |
| actor_id | uuid | FK → profiles(id) | User who performed the action |
| action | varchar(50) | NOT NULL | created, updated, deleted, completed, approved, rejected, delegated, rewound, etc. |
| entity_type | varchar(30) | NOT NULL | flow, stage, task, approval, message, etc. |
| entity_id | uuid | NOT NULL | |
| changes | jsonb | DEFAULT '{}' | Before/after snapshot of changes |
| metadata | jsonb | DEFAULT '{}' | Additional context |
| created_at | timestamptz | DEFAULT now() | |

**Indexes:** `idx_activity_logs_entity` (entity_type, entity_id), `idx_activity_logs_org` (organization_id, created_at), `idx_activity_logs_actor` (actor_id, created_at)

#### `subscriptions`
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | |
| organization_id | uuid | FK → organizations(id) ON DELETE CASCADE | |
| plan | varchar(20) | NOT NULL | free, starter, growth, scale |
| status | varchar(20) | DEFAULT 'active' | active, past_due, cancelled, trialing |
| billing_cycle | varchar(10) | DEFAULT 'monthly' | monthly, yearly |
| current_period_start | timestamptz | NOT NULL | |
| current_period_end | timestamptz | NOT NULL | |
| payment_provider | varchar(20) | | stripe, etc. |
| external_id | varchar(255) | | Payment provider subscription ID |
| cancelled_at | timestamptz | | |
| created_at | timestamptz | DEFAULT now() | |
| updated_at | timestamptz | DEFAULT now() | |

**Indexes:** `idx_subscriptions_org` (organization_id), `idx_subscriptions_status` (status)

---

## 3. API Endpoint Contracts

Base URL: `https://api.flowmind.app/v1`

All endpoints require `Authorization: Bearer <jwt>` header unless noted.

### 3.1 Auth

| Method | Path | Description |
|--------|------|-------------|
| POST | `/auth/signup` | Register new user + create organization |
| POST | `/auth/login` | Login with email/password |
| POST | `/auth/logout` | Invalidate session |
| POST | `/auth/refresh` | Refresh JWT token |
| POST | `/auth/forgot-password` | Send password reset email |
| POST | `/auth/reset-password` | Reset password with token |
| GET | `/auth/me` | Get current user profile |

### 3.2 Organizations

| Method | Path | Description |
|--------|------|-------------|
| GET | `/organizations/:id` | Get organization details |
| PATCH | `/organizations/:id` | Update organization |
| GET | `/organizations/:id/members` | List organization members |
| POST | `/organizations/:id/invitations` | Create invitation |
| GET | `/organizations/:id/invitations` | List pending invitations |
| DELETE | `/organizations/:id/invitations/:invId` | Revoke invitation |
| POST | `/invitations/:token/accept` | Accept invitation (public) |

### 3.3 Teams

| Method | Path | Description |
|--------|------|-------------|
| GET | `/teams` | List teams in org |
| POST | `/teams` | Create team |
| GET | `/teams/:id` | Get team details |
| PATCH | `/teams/:id` | Update team |
| DELETE | `/teams/:id` | Delete team |
| POST | `/teams/:id/members` | Add member to team |
| DELETE | `/teams/:id/members/:profileId` | Remove member from team |

### 3.4 FlowMap

| Method | Path | Description |
|--------|------|-------------|
| GET | `/flows` | List flows (with filters: status, category) |
| POST | `/flows` | Create flow |
| GET | `/flows/:id` | Get flow with stages and connections |
| PATCH | `/flows/:id` | Update flow |
| DELETE | `/flows/:id` | Delete flow |
| POST | `/flows/:id/activate` | Activate a draft flow |
| POST | `/flows/:id/pause` | Pause active flow |
| POST | `/flows/:id/complete` | Mark flow completed |
| POST | `/flows/:id/rewind/:stageId` | Rewind flow to a specific stage |
| GET | `/flows/:id/versions` | List flow versions |
| GET | `/flows/:id/versions/:versionNum` | Get specific version snapshot |
| GET | `/flows/templates` | List template flows |
| POST | `/flows/from-template/:templateId` | Create flow from template |
| GET | `/flows/:id/stages` | List stages |
| POST | `/flows/:id/stages` | Create stage |
| PATCH | `/flows/:id/stages/:stageId` | Update stage |
| DELETE | `/flows/:id/stages/:stageId` | Delete stage |
| POST | `/flows/:id/stages/:stageId/complete` | Complete stage |
| POST | `/flows/:id/stages/insert` | Hotfix insert — add stage mid-flow |
| POST | `/flows/:id/stages/:stageId/delegate` | Delegate stage to another user |
| GET | `/flows/:id/connections` | List stage connections |
| POST | `/flows/:id/connections` | Create connection |
| DELETE | `/flows/:id/connections/:connId` | Delete connection |
| GET | `/flows/:id/tasks` | List all tasks in a flow |
| POST | `/tasks` | Create task |
| GET | `/tasks/:id` | Get task |
| PATCH | `/tasks/:id` | Update task |
| DELETE | `/tasks/:id` | Delete task |
| POST | `/tasks/:id/assign` | Assign user to task |
| DELETE | `/tasks/:id/assign/:profileId` | Remove assignment |
| GET | `/tasks/my` | Get tasks assigned to current user |

### 3.5 ContextChat

| Method | Path | Description |
|--------|------|-------------|
| GET | `/threads` | List threads (filter by type, reference) |
| POST | `/threads` | Create thread |
| GET | `/threads/:id` | Get thread with recent messages |
| PATCH | `/threads/:id` | Update thread (archive, title) |
| GET | `/threads/:id/messages` | List messages (paginated, cursor-based) |
| POST | `/threads/:id/messages` | Send message |
| PATCH | `/messages/:id` | Edit message |
| DELETE | `/messages/:id` | Delete message |
| POST | `/threads/:id/messages/:msgId/pin` | Pin a decision |
| DELETE | `/decision-pins/:id` | Unpin a decision |
| GET | `/threads/:id/pins` | List decision pins for thread |
| POST | `/threads/:id/ai-summary` | Generate AI summary of thread |

### 3.6 ClearScore

| Method | Path | Description |
|--------|------|-------------|
| GET | `/performance/me` | Get own performance metrics |
| GET | `/performance/members/:profileId` | Get member metrics (manager+) |
| GET | `/performance/team/:teamId` | Get team performance overview |
| GET | `/reports` | List performance reports |
| GET | `/reports/:id` | Get specific report |
| POST | `/reports/generate` | Trigger report generation |

### 3.7 DecisionFlow

| Method | Path | Description |
|--------|------|-------------|
| GET | `/approval-lines` | List approval lines |
| POST | `/approval-lines` | Create approval line |
| GET | `/approval-lines/:id` | Get approval line |
| PATCH | `/approval-lines/:id` | Update approval line |
| DELETE | `/approval-lines/:id` | Delete approval line |
| GET | `/approvals` | List approvals (filter: status, my-pending) |
| POST | `/approvals` | Create approval request |
| GET | `/approvals/:id` | Get approval detail |
| POST | `/approvals/:id/approve` | Approve |
| POST | `/approvals/:id/reject` | Reject |
| POST | `/approvals/:id/escalate` | Manual escalation |
| GET | `/approval-rules` | List rules |
| POST | `/approval-rules` | Create rule |
| PATCH | `/approval-rules/:id` | Update rule |
| DELETE | `/approval-rules/:id` | Delete rule |

### 3.8 Notifications

| Method | Path | Description |
|--------|------|-------------|
| GET | `/notifications` | List notifications (paginated) |
| PATCH | `/notifications/:id/read` | Mark as read |
| POST | `/notifications/read-all` | Mark all as read |
| GET | `/notifications/unread-count` | Get unread count |

### 3.9 File Attachments

| Method | Path | Description |
|--------|------|-------------|
| POST | `/attachments/upload` | Upload file (multipart) |
| GET | `/attachments/:id` | Get attachment metadata |
| GET | `/attachments/:id/download` | Download file |
| DELETE | `/attachments/:id` | Delete attachment |

---

## 4. Authentication Flow

```
┌──────────┐        ┌──────────┐        ┌──────────────┐
│  Client   │        │  NestJS  │        │  Supabase    │
│ (Next.js) │        │ Backend  │        │  Auth        │
└─────┬─────┘        └─────┬────┘        └──────┬───────┘
      │                    │                     │
      │  1. signup/login   │                     │
      │───────────────────────────────────────>  │
      │                    │                     │
      │  2. JWT + refresh  │                     │
      │<───────────────────────────────────────  │
      │                    │                     │
      │  3. API request    │                     │
      │  (Bearer JWT)      │                     │
      │──────────────────> │                     │
      │                    │                     │
      │                    │ 4. verify JWT       │
      │                    │────────────────────>│
      │                    │                     │
      │                    │ 5. user + claims     │
      │                    │<────────────────────│
      │                    │                     │
      │                    │ 6. check RBAC       │
      │                    │  (org role + team)  │
      │                    │                     │
      │  7. response       │                     │
      │<───────────────────│                     │
```

### Authentication Details

1. **Registration:** User signs up via Supabase Auth (email/password or OAuth). On first signup, a trigger creates a `profiles` row and an `organizations` row (user becomes owner).

2. **JWT Claims:** Supabase issues JWTs containing:
   - `sub`: user UUID
   - `email`: user email
   - Custom claims (set via Supabase hook or trigger):
     - `organization_id`: current org
     - `org_role`: owner | admin | manager | member

3. **Backend Validation:** NestJS `AuthGuard` extracts and verifies the JWT on every request using Supabase's JWT secret. Decoded claims are attached to the request context.

4. **Role-Based Access Control (RBAC):**

   | Role | Permissions |
   |------|-------------|
   | `owner` | Full access, billing, delete org |
   | `admin` | Manage members, teams, flows, settings |
   | `manager` | Manage assigned teams, view team reports |
   | `member` | View/edit assigned tasks, participate in chat |

   Guards: `@Roles('admin', 'owner')` decorator on controllers/handlers.

5. **Row Level Security (RLS):** Supabase RLS policies ensure data isolation per organization. All tables include `organization_id` and RLS policies check `auth.jwt() ->> 'organization_id'`.

---

## 5. Real-time Architecture

```
┌──────────────────┐          ┌──────────────────┐
│   Next.js Client │          │   Next.js Client  │
│   (User A)       │          │   (User B)        │
└────────┬─────────┘          └────────┬──────────┘
         │                             │
         │  Supabase Realtime          │  Supabase Realtime
         │  (Postgres Changes)         │  (Postgres Changes)
         │                             │
         ▼                             ▼
┌────────────────────────────────────────────────┐
│              Supabase Realtime                  │
│                                                 │
│  Channels:                                      │
│  - org:{orgId}:flows      → flow status changes │
│  - org:{orgId}:tasks      → task updates        │
│  - thread:{threadId}      → new messages        │
│  - org:{orgId}:approvals  → approval status     │
│  - user:{profileId}:notif → personal notifs     │
└────────────────────┬───────────────────────────┘
                     │
                     │ Postgres NOTIFY triggers
                     │
┌────────────────────▼───────────────────────────┐
│              PostgreSQL Database                 │
│  (INSERT/UPDATE triggers publish to channels)   │
└────────────────────────────────────────────────┘
```

### Channel Strategy

| Channel Pattern | Events | Subscribers |
|----------------|--------|-------------|
| `org:{orgId}:flows` | flow.created, flow.updated, stage.completed | Dashboard viewers |
| `org:{orgId}:tasks` | task.created, task.updated, task.assigned | Task board viewers |
| `thread:{threadId}` | message.created, message.updated, pin.created | Thread participants |
| `org:{orgId}:approvals` | approval.requested, approval.decided, approval.escalated | Approval dashboards |
| `user:{profileId}:notifications` | notification.created | Individual user |

### How It Works

1. **Database triggers** fire on INSERT/UPDATE to key tables (tasks, messages, approvals, notifications).
2. **Supabase Realtime** listens to Postgres changes and broadcasts to subscribed channels.
3. **Frontend clients** subscribe to relevant channels on page mount:
   - Dashboard: `org:{orgId}:flows` + `org:{orgId}:tasks`
   - Chat: `thread:{threadId}`
   - Notifications bell: `user:{profileId}:notifications`
4. **NestJS WebSocket gateway** provides additional server-push for computed events:
   - Delay alerts (cascade calculations)
   - Schedule recalculations after hotfix insert / rewind
   - AI summary completion callbacks

### Optimistic Updates

- Chat messages are shown immediately on the sender's UI before server confirmation.
- Task status changes use optimistic UI with rollback on failure.
- React Query `onMutate` handler for instant feedback.
