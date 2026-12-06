'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/lib/api-client';
import type { Lead, ResearchReport } from '@/lib/types';
import { LeadStatusBadge } from './StatusBadge';
import ReportView from './ReportView';

interface LeadOption { id: string; companyName: string; contactPerson: string }

export default function ResearchWorkspace({
  leads, lead, report,
}: { leads: LeadOption[]; lead: Lead; report: ResearchReport | null }) {
  const router = useRouter();
  const [busy, setBusy] = useState<'research' | 'followup' | null>(null);
  const [error, setError] = useState('');

  async function runResearch() {
    setBusy('research');
    setError('');
    try {
      await api('/api/research', 'POST', { leadId: lead.id });
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(null);
    }
  }

  async function draftFollowup() {
    setBusy('followup');
    setError('');
    try {
      const res = await api<{ followup: { id: string } }>('/api/followups', 'POST', { leadId: lead.id });
      router.push(`/followups/${res.followup.id}`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="card flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="w-full max-w-md">
          <label className="label" htmlFor="lead-select">Lead</label>
          <select
            id="lead-select"
            className="input"
            value={lead.id}
            onChange={(e) => router.push(`/research?leadId=${e.target.value}`)}
          >
            {leads.map((l) => (
              <option key={l.id} value={l.id}>{l.companyName} — {l.contactPerson}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-primary" onClick={runResearch} disabled={busy !== null}>
            {busy === 'research' ? 'Researching…' : report ? 'Re-run AI research' : 'Run AI research'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={draftFollowup} disabled={busy !== null}>
            {busy === 'followup' ? 'Drafting…' : 'Draft follow-up email'}
          </button>
        </div>
      </div>

      {error && <p className="text-sm text-rose-600">{error}</p>}

      <div className="card">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-lg font-semibold">{lead.companyName}</h2>
          <LeadStatusBadge status={lead.status} />
        </div>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
          <div><dt className="text-slate-500">Industry</dt><dd className="font-medium text-slate-800">{lead.industry}</dd></div>
          <div><dt className="text-slate-500">Contact</dt><dd className="font-medium text-slate-800">{lead.contactPerson}</dd></div>
          <div><dt className="text-slate-500">Email</dt><dd className="font-medium text-slate-800">{lead.email}</dd></div>
        </dl>
        {lead.requirements && (
          <div className="mt-4 rounded-lg bg-slate-50 p-4 text-sm text-slate-700">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Stated requirements</p>
            {lead.requirements}
          </div>
        )}
      </div>

      {report ? (
        <ReportView report={report} />
      ) : (
        <div className="card text-center text-sm text-slate-500">
          No research yet for this lead. Run AI research to generate an overview, product matches and discovery questions.
        </div>
      )}
    </div>
  );
}
