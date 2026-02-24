'use client';

import { create } from 'zustand';

// ============================================================
// Types
// ============================================================

export interface ThreadParticipant {
  id: string;
  full_name: string;
  display_name: string | null;
  avatar_url: string | null;
}

export interface ThreadSummary {
  id: string;
  title: string;
  thread_type: 'task' | 'stage' | 'flow' | 'direct' | 'group';
  reference_id: string | null;
  last_message: string | null;
  last_message_at: string | null;
  unread_count: number;
  participants: ThreadParticipant[];
  has_decision_pin: boolean;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  id: string;
  thread_id: string;
  sender_id: string | null;
  sender: ThreadParticipant | null;
  content: string;
  message_type: 'text' | 'system' | 'ai_summary';
  parent_id: string | null;
  mentions: Array<{ type: string; id: string }>;
  is_edited: boolean;
  read_by: Array<{ profile_id: string; read_at: string }>;
  is_pinned: boolean;
  pin_summary: string | null;
  attachments: Array<{
    id: string;
    file_name: string;
    file_size: number;
    mime_type: string;
  }>;
  created_at: string;
  updated_at: string;
}

// ============================================================
// Mock Data
// ============================================================

const mockParticipants: ThreadParticipant[] = [
  { id: 'u1', full_name: '김민수', display_name: null, avatar_url: null },
  { id: 'u2', full_name: '이지은', display_name: null, avatar_url: null },
  { id: 'u3', full_name: '박서준', display_name: null, avatar_url: null },
  { id: 'u4', full_name: '최유진', display_name: null, avatar_url: null },
  { id: 'u5', full_name: '정하늘', display_name: null, avatar_url: null },
];

const CURRENT_USER_ID = 'u1';

const mockThreads: ThreadSummary[] = [
  {
    id: 't1',
    title: '마케팅 캠페인 - 콘텐츠 제작',
    thread_type: 'task',
    reference_id: 'task-1',
    last_message: '디자인 시안 확인 부탁드립니다. 내일까지 피드백 주세요!',
    last_message_at: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    unread_count: 3,
    participants: [mockParticipants[0], mockParticipants[1], mockParticipants[3]],
    has_decision_pin: true,
    is_archived: false,
    created_at: '2026-02-20T09:00:00Z',
    updated_at: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
  },
  {
    id: 't2',
    title: '제품 출시 플로우',
    thread_type: 'flow',
    reference_id: 'flow-1',
    last_message: 'QA 테스트 일정이 조정되었습니다.',
    last_message_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    unread_count: 0,
    participants: [mockParticipants[0], mockParticipants[1], mockParticipants[2], mockParticipants[4]],
    has_decision_pin: false,
    is_archived: false,
    created_at: '2026-02-18T10:00:00Z',
    updated_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
  {
    id: 't3',
    title: '고객 온보딩 - 피드백 수집 단계',
    thread_type: 'stage',
    reference_id: 'stage-1',
    last_message: '@박서준 설문 양식 수정사항 반영했습니다.',
    last_message_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    unread_count: 1,
    participants: [mockParticipants[2], mockParticipants[3]],
    has_decision_pin: true,
    is_archived: false,
    created_at: '2026-02-19T14:00:00Z',
    updated_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 't4',
    title: '디자인 리뷰 회의',
    thread_type: 'group',
    reference_id: null,
    last_message: '다음 주 월요일에 디자인 리뷰 미팅 잡겠습니다.',
    last_message_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    unread_count: 0,
    participants: [mockParticipants[0], mockParticipants[1], mockParticipants[2], mockParticipants[3], mockParticipants[4]],
    has_decision_pin: false,
    is_archived: false,
    created_at: '2026-02-15T11:00:00Z',
    updated_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 't5',
    title: '이지은',
    thread_type: 'direct',
    reference_id: null,
    last_message: '네, 내일 오전에 미팅 가능합니다.',
    last_message_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    unread_count: 0,
    participants: [mockParticipants[0], mockParticipants[1]],
    has_decision_pin: false,
    is_archived: false,
    created_at: '2026-02-10T16:00:00Z',
    updated_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

const mockMessages: Record<string, ChatMessage[]> = {
  t1: [
    {
      id: 'm1',
      thread_id: 't1',
      sender_id: 'u2',
      sender: mockParticipants[1],
      content: '마케팅 캠페인 콘텐츠 제작을 시작하겠습니다. 일정 확인 부탁드립니다.',
      message_type: 'text',
      parent_id: null,
      mentions: [],
      is_edited: false,
      read_by: [
        { profile_id: 'u1', read_at: '2026-02-20T09:05:00Z' },
        { profile_id: 'u4', read_at: '2026-02-20T09:10:00Z' },
      ],
      is_pinned: false,
      pin_summary: null,
      attachments: [],
      created_at: '2026-02-20T09:00:00Z',
      updated_at: '2026-02-20T09:00:00Z',
    },
    {
      id: 'm2',
      thread_id: 't1',
      sender_id: null,
      sender: null,
      content: '최유진님이 참여했습니다',
      message_type: 'system',
      parent_id: null,
      mentions: [],
      is_edited: false,
      read_by: [],
      is_pinned: false,
      pin_summary: null,
      attachments: [],
      created_at: '2026-02-20T09:15:00Z',
      updated_at: '2026-02-20T09:15:00Z',
    },
    {
      id: 'm3',
      thread_id: 't1',
      sender_id: 'u1',
      sender: mockParticipants[0],
      content: '좋습니다! 이번 주 금요일까지 1차 초안 목표로 하죠.',
      message_type: 'text',
      parent_id: null,
      mentions: [],
      is_edited: false,
      read_by: [
        { profile_id: 'u2', read_at: '2026-02-20T10:05:00Z' },
        { profile_id: 'u4', read_at: '2026-02-20T10:10:00Z' },
      ],
      is_pinned: true,
      pin_summary: '1차 초안 마감: 이번 주 금요일',
      attachments: [],
      created_at: '2026-02-20T10:00:00Z',
      updated_at: '2026-02-20T10:00:00Z',
    },
    {
      id: 'm4',
      thread_id: 't1',
      sender_id: 'u4',
      sender: mockParticipants[3],
      content: '참고할 만한 레퍼런스 자료 공유합니다.',
      message_type: 'text',
      parent_id: null,
      mentions: [],
      is_edited: false,
      read_by: [
        { profile_id: 'u1', read_at: '2026-02-21T09:05:00Z' },
        { profile_id: 'u2', read_at: '2026-02-21T09:10:00Z' },
      ],
      is_pinned: false,
      pin_summary: null,
      attachments: [
        { id: 'a1', file_name: '레퍼런스_자료.pdf', file_size: 2048000, mime_type: 'application/pdf' },
      ],
      created_at: '2026-02-21T09:00:00Z',
      updated_at: '2026-02-21T09:00:00Z',
    },
    {
      id: 'm5',
      thread_id: 't1',
      sender_id: 'u2',
      sender: mockParticipants[1],
      content: '@김민수 디자인 시안 1차 완성했습니다. 확인 부탁드립니다.',
      message_type: 'text',
      parent_id: null,
      mentions: [{ type: 'profile', id: 'u1' }],
      is_edited: false,
      read_by: [{ profile_id: 'u4', read_at: '2026-02-22T14:05:00Z' }],
      is_pinned: false,
      pin_summary: null,
      attachments: [
        { id: 'a2', file_name: '디자인_시안_v1.fig', file_size: 5120000, mime_type: 'application/octet-stream' },
      ],
      created_at: '2026-02-22T14:00:00Z',
      updated_at: '2026-02-22T14:00:00Z',
    },
    {
      id: 'm6',
      thread_id: 't1',
      sender_id: 'u4',
      sender: mockParticipants[3],
      content: '디자인 시안 확인 부탁드립니다. 내일까지 피드백 주세요!',
      message_type: 'text',
      parent_id: null,
      mentions: [],
      is_edited: false,
      read_by: [],
      is_pinned: false,
      pin_summary: null,
      attachments: [],
      created_at: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
      updated_at: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    },
  ],
};

// ============================================================
// Store
// ============================================================

interface ChatState {
  threads: ThreadSummary[];
  currentThread: ThreadSummary | null;
  messages: ChatMessage[];
  isLoadingThreads: boolean;
  isLoadingMessages: boolean;
  currentUserId: string;

  fetchThreads: () => void;
  fetchMessages: (threadId: string) => void;
  sendMessage: (threadId: string, content: string, mentions?: Array<{ type: string; id: string }>) => void;
  pinMessage: (messageId: string, summary: string) => void;
  unpinMessage: (messageId: string) => void;
  markAsRead: (threadId: string) => void;
  setCurrentThread: (thread: ThreadSummary | null) => void;
  getParticipants: () => ThreadParticipant[];
}

export const useChatStore = create<ChatState>((set, get) => ({
  threads: [],
  currentThread: null,
  messages: [],
  isLoadingThreads: false,
  isLoadingMessages: false,
  currentUserId: CURRENT_USER_ID,

  fetchThreads: () => {
    set({ isLoadingThreads: true });
    // Simulate API call
    setTimeout(() => {
      set({ threads: mockThreads, isLoadingThreads: false });
    }, 300);
  },

  fetchMessages: (threadId: string) => {
    set({ isLoadingMessages: true });
    setTimeout(() => {
      const messages = mockMessages[threadId] ?? [];
      set({ messages, isLoadingMessages: false });
    }, 200);
  },

  sendMessage: (threadId: string, content: string, mentions?: Array<{ type: string; id: string }>) => {
    const { messages, currentUserId } = get();
    const newMessage: ChatMessage = {
      id: `m-${Date.now()}`,
      thread_id: threadId,
      sender_id: currentUserId,
      sender: mockParticipants.find((p) => p.id === currentUserId) ?? null,
      content,
      message_type: 'text',
      parent_id: null,
      mentions: mentions ?? [],
      is_edited: false,
      read_by: [],
      is_pinned: false,
      pin_summary: null,
      attachments: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    set({ messages: [...messages, newMessage] });

    // Update thread's last message
    set((state) => ({
      threads: state.threads.map((t) =>
        t.id === threadId
          ? { ...t, last_message: content, last_message_at: newMessage.created_at, updated_at: newMessage.created_at }
          : t,
      ),
    }));
  },

  pinMessage: (messageId: string, summary: string) => {
    set((state) => ({
      messages: state.messages.map((m) =>
        m.id === messageId ? { ...m, is_pinned: true, pin_summary: summary } : m,
      ),
    }));
  },

  unpinMessage: (messageId: string) => {
    set((state) => ({
      messages: state.messages.map((m) =>
        m.id === messageId ? { ...m, is_pinned: false, pin_summary: null } : m,
      ),
    }));
  },

  markAsRead: (threadId: string) => {
    set((state) => ({
      threads: state.threads.map((t) =>
        t.id === threadId ? { ...t, unread_count: 0 } : t,
      ),
    }));
  },

  setCurrentThread: (thread: ThreadSummary | null) => {
    set({ currentThread: thread });
  },

  getParticipants: () => {
    return mockParticipants;
  },
}));
