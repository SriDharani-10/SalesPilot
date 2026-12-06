'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/lib/api-client';

export default function NewFollowupForm({ leads }: { leads: { id: string; name: string }[] }) {
  const router = useRouter();
  const [leadId, setLeadId] = useState(leads[0]?.id ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function generate() {
    setBusy(true);
    setError('');
    try {
      const res = await api<{ followup: { id: string } }>('/api/followups', 'POST', { leadId });
      router.push(`/followups/${res.followup.id}`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  if (leads.length === 0) return <p className="text-sm text-slate-500">Add a lead before generating follow-ups.</p>;

  return (
    <div className="card flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="flex-1">
        <label className="label" htmlFor="new-followup-lead">Generate a draft for</label>
        <select id="new-followup-lead" className="input" value={leadId} onChange={(e) => setLeadId(e.target.value)}>
          {leads.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
      </div>
      <button type="button" className="btn btn-primary" onClick={generate} disabled={busy || !leadId}>
        {busy ? 'Generating…' : 'Generate draft'}
      </button>
      {error && <p className="text-sm text-rose-600">{error}</p>}
    </div>
  );
}
