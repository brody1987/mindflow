import { GitBranch } from 'lucide-react';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center gap-2">
          <div className="flex items-center gap-2">
            <GitBranch className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold">FlowMind</span>
          </div>
          <p className="text-sm text-muted-foreground">
            스마트한 업무 흐름 플랫폼
          </p>
        </div>
        {children}
      </div>
    </div>
  );
}
