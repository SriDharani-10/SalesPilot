'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { Pencil, Sparkles, Trash2 } from 'lucide-react';
import { api } from '@/lib/api-client';
import { fmtDate } from '@/lib/labels';
import { INDUSTRIES, LEAD_STATUSES, type Lead, type LeadStatus } from '@/lib/types';
import LeadForm from './LeadForm';
import Modal from './Modal';
import { LeadStatusBadge } from './StatusBadge';

export default function LeadsManager({
  leads, initialQuery = '', initialStatus = '',
}: { leads: Lead[]; initialQuery?: string; initialStatus?: string }) {
  const router = useRouter();
  const [q, setQ] = useState(initialQuery);
  const [status, setStatus] = useState(initialStatus);
  const [industry, setIndustry] = useState('');
  const [editing, setEditing] = useState<Lead | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Lead | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return leads.filter(
      (l) =>
        (!status || l.status === status) &&
        (!industry || l.industry === industry) &&
        (!term || [l.companyName, l.contactPerson, l.email].some((v) => v.toLowerCase().includes(term))),
    );
  }, [leads, q, status, industry]);

  const industries = useMemo(
    () => Array.from(new Set<string>([...INDUSTRIES, ...leads.map((l) => l.industry)])),
    [leads],
  );

  async function changeStatus(lead: Lead, next: LeadStatus) {
    setBusyId(lead.id);
    setError('');
    try {
      await api(`/api/leads/${lead.id}`, 'PATCH', { status: next });
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    try {
      await api(`/api/leads/${deleting.id}`, 'DELETE');
      setDeleting(null);
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setDeleting(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">{rows.length} of {leads.length} leads</p>
        <button type="button" className="btn btn-primary" onClick={() => setEditing('new')}>+ Add lead</button>
      </div>

      <div className="card flex flex-col gap-3 p-4 md:flex-row">
        <input className="input md:max-w-sm" type="search" placeholder="Search company, contact or email" aria-label="Search leads" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input md:w-44" aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {LEAD_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className="input md:w-64" aria-label="Filter by industry" value={industry} onChange={(e) => setIndustry(e.target.value)}>
          <option value="">All industries</option>
          {industries.map((i) => <option key={i} value={i}>{i}</option>)}
        </select>
      </div>

      {error && <p className="text-sm text-rose-600">{error}</p>}

      <div className="card overflow-x-auto p-0">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Company</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Owner</th>
              <th className="px-4 py-3">Updated</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((l) => (
              <tr key={l.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-900">{l.companyName}</p>
                  <p className="text-xs text-slate-500">{l.industry}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="text-slate-800">{l.contactPerson}</p>
                  <p className="text-xs text-slate-500">{l.email}</p>
                </td>
                <td className="px-4 py-3 text-slate-600">{l.source}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <LeadStatusBadge status={l.status} />
                    <select
                      aria-label={`Change status for ${l.companyName}`}
                      className="input w-auto py-1 text-xs"
                      value={l.status}
                      disabled={busyId === l.id}
                      onChange={(e) => changeStatus(l, e.target.value as LeadStatus)}
                    >
                      {LEAD_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-600">{l.ownerName}</td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-500">{fmtDate(l.updatedAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <Link href={`/research?leadId=${l.id}`} className="btn btn-secondary px-2.5 py-1.5 text-xs">
                      <Sparkles size={14} /> Research
                    </Link>
                    <button type="button" className="btn btn-ghost p-2" aria-label={`Edit ${l.companyName}`} onClick={() => setEditing(l)}>
                      <Pencil size={16} />
                    </button>
                    <button type="button" className="btn btn-ghost p-2 text-rose-600" aria-label={`Delete ${l.companyName}`} onClick={() => setDeleting(l)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-12 text-center text-slate-500">No leads match these filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <Modal title={editing === 'new' ? 'Add new lead' : `Edit ${editing.companyName}`} onClose={() => setEditing(null)}>
          <LeadForm
            lead={editing === 'new' ? undefined : editing}
            onCancel={() => setEditing(null)}
            onSaved={() => { setEditing(null); router.refresh(); }}
          />
        </Modal>
      )}

      {deleting && (
        <Modal title="Delete lead" onClose={() => setDeleting(null)}>
          <p className="text-sm text-slate-600">
            Delete <strong>{deleting.companyName}</strong>? Its research reports and follow-up drafts will also be removed. This cannot be undone.
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" className="btn btn-secondary" onClick={() => setDeleting(null)}>Cancel</button>
            <button type="button" className="btn btn-danger" onClick={confirmDelete}>Delete lead</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
