'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  GitBranch,
  MessageSquare,
  BarChart3,
  CheckSquare,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ROUTES } from '@/lib/constants';

const mobileNavItems = [
  { label: '홈', href: ROUTES.HOME, icon: Home },
  { label: '플로우', href: ROUTES.FLOWS, icon: GitBranch },
  { label: '소통', href: ROUTES.CHAT, icon: MessageSquare },
  { label: '성과', href: ROUTES.SCORE, icon: BarChart3 },
  { label: '결재', href: ROUTES.DECISIONS, icon: CheckSquare },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t bg-background md:hidden">
      <div className="flex h-16 items-center justify-around">
        {mobileNavItems.map((item) => {
          const isActive =
            item.href === '/'
              ? pathname === '/'
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center gap-1 px-3 py-2 text-xs transition-colors',
                isActive
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <item.icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
