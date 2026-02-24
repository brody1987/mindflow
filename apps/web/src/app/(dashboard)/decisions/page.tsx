'use client';

import { useEffect, useState } from 'react';
import { Search, SlidersHorizontal, FileText } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ApprovalStatsBar } from '@/components/decisions/approval-stats-bar';
import { ApprovalCard } from '@/components/decisions/approval-card';
import { ApprovalActionDialog } from '@/components/decisions/approval-action-dialog';
import { useDecisionStore, type ApprovalTab } from '@/stores/decision-store';

export default function DecisionsPage() {
  const {
    activeTab,
    searchQuery,
    urgencyFilter,
    stats,
    isLoading,
    setActiveTab,
    setSearchQuery,
    setUrgencyFilter,
    fetchApprovals,
    filteredApprovals,
    approveApproval,
    rejectApproval,
  } = useDecisionStore();

  const [actionDialog, setActionDialog] = useState<{
    open: boolean;
    type: 'approve' | 'reject';
    approvalId: string;
  }>({ open: false, type: 'approve', approvalId: '' });

  useEffect(() => {
    fetchApprovals();
  }, [fetchApprovals]);

  const approvals = filteredApprovals();

  const handleQuickApprove = (id: string) => {
    setActionDialog({ open: true, type: 'approve', approvalId: id });
  };

  const handleQuickReject = (id: string) => {
    setActionDialog({ open: true, type: 'reject', approvalId: id });
  };

  const handleConfirmAction = async (comment: string) => {
    if (actionDialog.type === 'approve') {
      await approveApproval(actionDialog.approvalId, comment);
    } else {
      await rejectApproval(actionDialog.approvalId, comment);
    }
    await fetchApprovals();
  };

  const emptyMessages: Record<ApprovalTab, string> = {
    pending: '대기 중인 결재가 없습니다.',
    approved: '승인된 결재가 없습니다.',
    rejected: '반려된 결재가 없습니다.',
    all: '결재 내역이 없습니다.',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">결재</h1>
        <p className="text-sm text-muted-foreground">
          결재 요청을 확인하고 처리하세요.
        </p>
      </div>

      {/* Stats bar */}
      <ApprovalStatsBar stats={stats} />

      {/* Tabs + Filters */}
      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as ApprovalTab)}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList>
            <TabsTrigger value="pending">대기 중</TabsTrigger>
            <TabsTrigger value="approved">승인됨</TabsTrigger>
            <TabsTrigger value="rejected">반려됨</TabsTrigger>
            <TabsTrigger value="all">전체</TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="검색..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-8 w-48 pl-8 text-sm"
              />
            </div>
            <Select
              value={urgencyFilter}
              onValueChange={(v) => setUrgencyFilter(v as 'all' | 'urgent' | 'normal')}
            >
              <SelectTrigger className="h-8 w-28 text-sm">
                <SlidersHorizontal className="mr-1.5 h-3 w-3" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체</SelectItem>
                <SelectItem value="urgent">긴급</SelectItem>
                <SelectItem value="normal">일반</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Content for each tab - same list, filtered by store */}
        {(['pending', 'approved', 'rejected', 'all'] as ApprovalTab[]).map((tab) => (
          <TabsContent key={tab} value={tab} className="mt-4">
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              </div>
            ) : approvals.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
                <FileText className="mb-3 h-10 w-10" />
                <p className="text-sm">{emptyMessages[tab]}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {approvals.map((approval) => (
                  <ApprovalCard
                    key={approval.id}
                    approval={approval}
                    onApprove={approval.status === 'pending' ? handleQuickApprove : undefined}
                    onReject={approval.status === 'pending' ? handleQuickReject : undefined}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>

      {/* Action dialog */}
      <ApprovalActionDialog
        open={actionDialog.open}
        onOpenChange={(open) => setActionDialog((s) => ({ ...s, open }))}
        type={actionDialog.type}
        onConfirm={handleConfirmAction}
      />
    </div>
  );
}
