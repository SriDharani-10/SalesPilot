import LeadsManager from '@/components/LeadsManager';
import PageHeader from '@/components/PageHeader';
import { requirePageUser } from '@/lib/auth';
import { listLeads } from '@/lib/services/leads';

export const dynamic = 'force-dynamic';

export default async function LeadsPage({ searchParams }: { searchParams: { q?: string; status?: string } }) {
  const user = await requirePageUser();
  const leads = await listLeads(user, {});
  return (
    <div className="space-y-6">
      <PageHeader title="Lead management" description="Track prospects, update their status and queue them for AI research." />
      <LeadsManager leads={leads} initialQuery={searchParams.q} initialStatus={searchParams.status} />
    </div>
  );
}
