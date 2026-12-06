'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { History, LayoutDashboard, Mail, Rocket, Sparkles, Users, type LucideIcon } from 'lucide-react';
import { api } from '@/lib/api-client';
import type { CurrentUser, Role } from '@/lib/types';

const NAV: { href: string; label: string; icon: LucideIcon }[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/leads', label: 'Leads', icon: Users },
  { href: '/research', label: 'AI Research', icon: Sparkles },
  { href: '/followups', label: 'Follow-ups', icon: Mail },
  { href: '/activity', label: 'Activity', icon: History },
];

export default function Sidebar({ user, demoMode }: { user: CurrentUser; demoMode: boolean }) {
  const pathname = usePathname();
  const router = useRouter();

  async function switchRole(role: Role) {
    await api('/api/auth/demo', 'POST', { role });
    router.refresh();
  }

  async function signOut() {
    await api('/api/auth/logout', 'POST');
    router.replace('/login');
    router.refresh();
  }

  return (
    <aside className="border-b border-slate-200 bg-white md:flex md:min-h-screen md:w-60 md:flex-col md:border-b-0 md:border-r">
      <div className="flex items-center gap-3 px-5 py-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
          <Rocket size={16} />
        </div>
        <div>
          <p className="font-semibold leading-tight">SalesPilot</p>
          <p className="text-xs text-slate-500">AI sales workspace</p>
        </div>
      </div>

      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-1 md:flex-col md:overflow-visible md:pb-0">
        {NAV.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
                active ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <item.icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 border-t border-slate-200 p-4">
        <div>
          <p className="truncate text-sm font-medium">{user.name}</p>
          <p className="text-xs capitalize text-slate-500">{user.role}</p>
        </div>
        {demoMode && (
          <select
            aria-label="Demo role"
            className="input text-xs"
            value={user.role}
            onChange={(e) => switchRole(e.target.value as Role)}
          >
            <option value="salesperson">Demo: Salesperson</option>
            <option value="manager">Demo: Manager</option>
          </select>
        )}
        <button type="button" className="btn btn-secondary w-full text-xs" onClick={signOut}>Sign out</button>
      </div>
    </aside>
  );
}
