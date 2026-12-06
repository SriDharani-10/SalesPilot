import type { ReactNode } from 'react';
import Sidebar from '@/components/Sidebar';
import { requirePageUser } from '@/lib/auth';
import { isSupabaseConfigured } from '@/lib/config';

export const dynamic = 'force-dynamic';

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await requirePageUser();
  return (
    <div className="min-h-screen md:flex">
      <Sidebar user={user} demoMode={!isSupabaseConfigured()} />
      <div className="min-w-0 flex-1">
        <header className="flex items-center gap-4 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
          <form action="/leads" className="w-full max-w-md">
            <input name="q" type="search" placeholder="Search leads by company, contact or email" aria-label="Search leads" className="input" />
          </form>
        </header>
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
