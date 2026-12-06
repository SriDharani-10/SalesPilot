import Link from 'next/link';
import { ActivityFeed } from '@/components/ActivityList';
import PageHeader from '@/components/PageHeader';
import StatCard from '@/components/StatCard';
import { LeadStatusBadge } from '@/components/StatusBadge';
import { requirePageUser } from '@/lib/auth';
import { getDashboard } from '@/lib/services/dashboard';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const user = await requirePageUser();
  const s = await getDashboard(user);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${user.name.split(' ')[0]}`}
        description="Your pipeline, research and approvals at a glance."
        action={<Link href="/leads" className="btn btn-primary">Manage leads</Link>}
      />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard label="Total leads" value={s.totalLeads} href="/leads" />
        <StatCard label="New leads" value={s.newLeads} href="/leads?status=New" />
        <StatCard label="Researched leads" value={s.researchedLeads} href="/research" />
        <StatCard label="Pending approvals" value={s.pendingApprovals} href="/followups?status=pending_approval" />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="card xl:col-span-2">
          <h2 className="mb-4 text-base font-semibold">Recent leads</h2>
          {s.recentLeads.length === 0 ? (
            <p className="text-sm text-slate-500">No leads yet. Add your first lead to get started.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {s.recentLeads.map((l) => (
                <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-900">{l.companyName}</p>
                    <p className="truncate text-sm text-slate-500">{l.contactPerson} · {l.industry}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <LeadStatusBadge status={l.status} />
                    <Link href={`/research?leadId=${l.id}`} className="text-sm font-medium text-indigo-600 hover:underline">Research</Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold">Recent activity</h2>
            <Link href="/activity" className="text-sm font-medium text-indigo-600 hover:underline">View all</Link>
          </div>
          <ActivityFeed items={s.recentActivities} />
        </section>
      </div>
    </div>
  );
}
