import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import ResearchWorkspace from '@/components/ResearchWorkspace';
import { requirePageUser } from '@/lib/auth';
import { listLeads } from '@/lib/services/leads';
import { getLatestReport } from '@/lib/services/research';

export const dynamic = 'force-dynamic';

export default async function ResearchPage({ searchParams }: { searchParams: { leadId?: string } }) {
  const user = await requirePageUser();
  const leads = await listLeads(user, {});

  if (leads.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader title="AI research workspace" />
        <div className="card text-sm text-slate-600">
          No leads yet. <Link href="/leads" className="font-medium text-indigo-600 hover:underline">Add a lead</Link> to start research.
        </div>
      </div>
    );
  }

  const selectedId = leads.some((l) => l.id === searchParams.leadId) ? searchParams.leadId! : leads[0].id;
  const lead = leads.find((l) => l.id === selectedId)!;
  const report = await getLatestReport(user, lead.id);

  return (
    <div className="space-y-6">
      <PageHeader title="AI research workspace" description="Verified lead facts, AI-generated analysis and product matching, clearly separated." />
      <ResearchWorkspace leads={leads.map((l) => ({ id: l.id, companyName: l.companyName, contactPerson: l.contactPerson }))} lead={lead} report={report} />
    </div>
  );
}
