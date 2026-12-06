'use client';

import { useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { ApiError, api } from '@/lib/api-client';
import { INDUSTRIES, LEAD_SOURCES, LEAD_STATUSES, type Lead, type LeadInput } from '@/lib/types';

const EMPTY: LeadInput = {
  companyName: '', contactPerson: '', email: '', phone: '', industry: INDUSTRIES[0],
  requirements: '', source: 'Inbound', status: 'New',
};

function Field({ label, error, children, className = '' }: { label: string; error?: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-rose-600">{error}</span>}
    </label>
  );
}

export default function LeadForm({ lead, onSaved, onCancel }: { lead?: Lead; onSaved: () => void; onCancel: () => void }) {
  const [form, setForm] = useState<LeadInput>(lead ? { ...lead } : EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (key: keyof LeadInput) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }) as LeadInput);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setErrors({});
    const payload: LeadInput = {
      companyName: form.companyName, contactPerson: form.contactPerson, email: form.email, phone: form.phone,
      industry: form.industry, requirements: form.requirements, source: form.source, status: form.status,
    };
    try {
      if (lead) await api(`/api/leads/${lead.id}`, 'PATCH', payload);
      else await api('/api/leads', 'POST', payload);
      onSaved();
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fields);
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <Field label="Company name" error={errors.companyName} className="sm:col-span-2">
        <input className="input" placeholder="e.g., TechNova Solutions" value={form.companyName} onChange={set('companyName')} />
      </Field>
      <Field label="Contact person" error={errors.contactPerson}>
        <input className="input" placeholder="e.g., Rahul Sharma" value={form.contactPerson} onChange={set('contactPerson')} />
      </Field>
      <Field label="Email" error={errors.email}>
        <input className="input" type="email" value={form.email} onChange={set('email')} />
      </Field>
      <Field label="Phone" error={errors.phone}>
        <input className="input" value={form.phone} onChange={set('phone')} />
      </Field>
      <Field label="Industry" error={errors.industry}>
        <select className="input" value={form.industry} onChange={set('industry')}>
          {INDUSTRIES.map((i) => <option key={i} value={i}>{i}</option>)}
        </select>
      </Field>
      <Field label="Source" error={errors.source}>
        <select className="input" value={form.source} onChange={set('source')}>
          {LEAD_SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </Field>
      <Field label="Status" error={errors.status}>
        <select className="input" value={form.status} onChange={set('status')}>
          {LEAD_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </Field>
      <Field label="Requirements" error={errors.requirements} className="sm:col-span-2">
        <textarea className="input" rows={4} placeholder="Describe the customer's software or platform requirements…" value={form.requirements} onChange={set('requirements')} />
      </Field>

      {error && <p className="text-sm text-rose-600 sm:col-span-2">{error}</p>}

      <div className="flex justify-end gap-2 sm:col-span-2">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : lead ? 'Save changes' : 'Add lead'}</button>
      </div>
    </form>
  );
}
