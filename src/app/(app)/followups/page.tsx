import Link from 'next/link';
import NewFollowupForm from '@/components/NewFollowupForm';
import PageHeader from '@/components/PageHeader';
import { FollowupStatusBadge } from '@/components/StatusBadge';
import { requirePageUser } from '@/lib/auth';
import { fmtDate } from '@/lib/labels';
import { FOLLOWUP_STATUSES, type FollowupStatus } from '@/lib/types';
import { listLeads } from '@/lib/services/leads';
import { listFollowups } from '@/lib/services/followups';

export const dynamic = 'force-dynamic';

const TABS: { value: string; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'draft', label: 'Drafts' },
  { value: 'pending_approval', label: 'Pending approval' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

export default async function FollowupsPage({ searchParams }: { searchParams: { status?: string } }) {
  const user = await requirePageUser();
  const status = (FOLLOWUP_STATUSES as readonly string[]).includes(searchParams.status ?? '')
    ? (searchParams.status as FollowupStatus)
    : undefined;
  const [items, leads] = await Promise.all([listFollowups(user, status), listLeads(user, {})]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI follow-up workspace"
        description="Generate drafts, edit them, then submit for manager approval. Nothing is sent automatically."
      />
      <NewFollowupForm leads={leads.map((l) => ({ id: l.id, name: l.companyName }))} />

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link
            key={t.value || 'all'}
            href={t.value ? `/followups?status=${t.value}` : '/followups'}
            className={`rounded-full px-3 py-1.5 text-sm font-medium ${
              (status ?? '') === t.value ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      <div className="card overflow-x-auto p-0">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Subject</th>
              <th className="px-4 py-3">Lead</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Created by</th>
              <th className="px-4 py-3">Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((f) => (
              <tr key={f.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <Link href={`/followups/${f.id}`} className="font-medium text-indigo-600 hover:underline">{f.subject}</Link>
                </td>
                <td className="px-4 py-3 text-slate-700">{f.leadName}</td>
                <td className="px-4 py-3"><FollowupStatusBadge status={f.status} /></td>
                <td className="px-4 py-3 text-slate-600">{f.createdByName}</td>
                <td className="px-4 py-3 text-slate-500">{fmtDate(f.updatedAt)}</td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-500">No follow-ups here yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
