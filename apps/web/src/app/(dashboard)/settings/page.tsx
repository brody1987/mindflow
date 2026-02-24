'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Loader2, Upload } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useAuthStore } from '@/stores/auth-store';

const mockMembers = [
  {
    id: '1',
    name: '김민수',
    email: 'minsu@example.com',
    role: 'admin',
    status: 'active',
  },
  {
    id: '2',
    name: '이지은',
    email: 'jieun@example.com',
    role: 'manager',
    status: 'active',
  },
  {
    id: '3',
    name: '박서준',
    email: 'seojun@example.com',
    role: 'member',
    status: 'active',
  },
  {
    id: '4',
    name: '최유진',
    email: 'yujin@example.com',
    role: 'member',
    status: 'invited',
  },
];

const roleLabels: Record<string, string> = {
  owner: '소유자',
  admin: '관리자',
  manager: '매니저',
  member: '멤버',
};

export default function SettingsPage() {
  const { profile, organization } = useAuthStore();
  const [isSaving, setIsSaving] = useState(false);

  const isAdmin = profile?.role === 'owner' || profile?.role === 'admin';

  const initials = profile?.full_name
    ? profile.full_name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'U';

  const handleSave = async () => {
    setIsSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 500));
    toast.success('설정이 저장되었습니다');
    setIsSaving(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">설정</h2>
        <p className="text-muted-foreground">
          계정 및 조직 설정을 관리합니다
        </p>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList>
          <TabsTrigger value="profile">프로필</TabsTrigger>
          {isAdmin && <TabsTrigger value="organization">조직</TabsTrigger>}
          {isAdmin && <TabsTrigger value="team">팀 관리</TabsTrigger>}
          <TabsTrigger value="notifications">알림</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>프로필 정보</CardTitle>
              <CardDescription>프로필 정보를 수정합니다</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={profile?.avatar_url ?? undefined} />
                  <AvatarFallback className="text-lg">{initials}</AvatarFallback>
                </Avatar>
                <Button variant="outline" size="sm">
                  <Upload className="mr-2 h-4 w-4" />
                  사진 변경
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="fullName">이름</Label>
                  <Input
                    id="fullName"
                    defaultValue={profile?.full_name ?? ''}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="displayName">표시 이름</Label>
                  <Input
                    id="displayName"
                    defaultValue={profile?.display_name ?? ''}
                    placeholder="선택 사항"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">이메일</Label>
                  <Input
                    id="email"
                    type="email"
                    defaultValue={profile?.email ?? ''}
                    disabled
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="jobTitle">직책</Label>
                  <Input
                    id="jobTitle"
                    defaultValue={profile?.job_title ?? ''}
                    placeholder="예: 프로젝트 매니저"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">전화번호</Label>
                  <Input
                    id="phone"
                    defaultValue={profile?.phone ?? ''}
                    placeholder="010-0000-0000"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={handleSave} disabled={isSaving}>
                  {isSaving && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  저장
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {isAdmin && (
          <TabsContent value="organization" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>조직 설정</CardTitle>
                <CardDescription>조직 기본 정보를 관리합니다</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-4">
                  <Avatar className="h-20 w-20">
                    <AvatarImage src={organization?.logo_url ?? undefined} />
                    <AvatarFallback className="text-lg">
                      {organization?.name?.[0]?.toUpperCase() ?? 'O'}
                    </AvatarFallback>
                  </Avatar>
                  <Button variant="outline" size="sm">
                    <Upload className="mr-2 h-4 w-4" />
                    로고 변경
                  </Button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="orgName">조직 이름</Label>
                    <Input
                      id="orgName"
                      defaultValue={organization?.name ?? ''}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="orgSlug">슬러그</Label>
                    <Input
                      id="orgSlug"
                      defaultValue={organization?.slug ?? ''}
                      disabled
                    />
                  </div>
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">플랜</p>
                    <p className="text-sm text-muted-foreground">
                      현재 {organization?.plan ?? 'free'} 플랜을 사용 중입니다
                    </p>
                  </div>
                  <Badge variant="secondary" className="capitalize">
                    {organization?.plan ?? 'free'}
                  </Badge>
                </div>

                <div className="flex justify-end">
                  <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    저장
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {isAdmin && (
          <TabsContent value="team" className="space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>팀 멤버</CardTitle>
                  <CardDescription>
                    조직 멤버를 관리합니다 (최대 {organization?.max_members ?? 5}명)
                  </CardDescription>
                </div>
                <Button size="sm">멤버 초대</Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>이름</TableHead>
                      <TableHead>이메일</TableHead>
                      <TableHead>역할</TableHead>
                      <TableHead>상태</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockMembers.map((member) => (
                      <TableRow key={member.id}>
                        <TableCell className="font-medium">
                          {member.name}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {member.email}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {roleLabels[member.role] ?? member.role}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {member.status === 'active' ? (
                            <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
                              활성
                            </Badge>
                          ) : (
                            <Badge variant="secondary">초대 중</Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>알림 설정</CardTitle>
              <CardDescription>알림 수신 방법을 설정합니다</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>태스크 할당 알림</Label>
                    <p className="text-sm text-muted-foreground">
                      새 태스크가 할당되면 알림을 받습니다
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>결재 요청 알림</Label>
                    <p className="text-sm text-muted-foreground">
                      결재 요청이 도착하면 알림을 받습니다
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>마감일 알림</Label>
                    <p className="text-sm text-muted-foreground">
                      태스크 마감일이 다가오면 알림을 받습니다
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>플로우 상태 변경 알림</Label>
                    <p className="text-sm text-muted-foreground">
                      관련 플로우의 상태가 변경되면 알림을 받습니다
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>소통 메시지 알림</Label>
                    <p className="text-sm text-muted-foreground">
                      새 메시지가 도착하면 알림을 받습니다
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>이메일 알림</Label>
                    <p className="text-sm text-muted-foreground">
                      중요 알림을 이메일로도 받습니다
                    </p>
                  </div>
                  <Switch />
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={handleSave} disabled={isSaving}>
                  {isSaving && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  저장
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
