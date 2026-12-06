'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/lib/api-client';
import { FOLLOWUP_LABEL } from '@/lib/labels';
import type { CurrentUser, Followup, Lead } from '@/lib/types';
import { FollowupStatusBadge } from './StatusBadge';

export default function FollowupEditor({ user, followup, lead }: { user: CurrentUser; followup: Followup; lead: Lead | null }) {
  const router = useRouter();
  const [subject, setSubject] = useState(followup.subject);
  const [body, setBody] = useState(followup.body);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notices, setNotices] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const isCreator = followup.createdBy === user.id;
  const editable = isCreator && (followup.status === 'draft' || followup.status === 'rejected');
  const canReview = user.role === 'manager' && followup.status === 'pending_approval';

  async function act(action: string, extra: Record<string, unknown> = {}) {
    setBusy(action);
    setError('');
    setNotices([]);
    try {
      const res = await api<{ warnings?: string[] }>(`/api/followups/${followup.id}`, 'PATCH', { action, ...extra });
      if (res.warnings?.length) setNotices(res.warnings);
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(null);
    }
  }

  async function copyEmail() {
    await navigator.clipboard.writeText(`Subject: ${followup.subject}\n\n${followup.body}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const mailto = lead
    ? `mailto:${encodeURIComponent(lead.email)}?subject=${encodeURIComponent(followup.subject)}&body=${encodeURIComponent(followup.body)}`
    : null;

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-4 text-sm text-indigo-900">
        <strong>Human approval required.</strong> Drafts are never sent automatically. A manager must approve before the email is ready to send from your own email app.
      </div>

      {error && <p className="text-sm text-rose-600">{error}</p>}
      {notices.map((n) => <p key={n} className="text-sm text-amber-700">{n}</p>)}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold">Email composer</h2>
              <FollowupStatusBadge status={followup.status} />
            </div>

            <label className="block">
              <span className="label">Subject</span>
              <input className="input" value={subject} disabled={!editable} onChange={(e) => setSubject(e.target.value)} />
            </label>
            <label className="block">
              <span className="label">Message</span>
              <textarea className="input" rows={14} value={body} disabled={!editable} onChange={(e) => setBody(e.target.value)} />
            </label>

            {followup.recommendations.length > 0 && (
              <div>
                <p className="label">Recommended products</p>
                <div className="flex flex-wrap gap-2">
                  {followup.recommendations.map((r) => (
                    <span key={r} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">{r}</span>
                  ))}
                </div>
              </div>
            )}
            <div>
              <p className="label">Call to action</p>
              <p className="text-sm text-slate-800">{followup.callToAction || '—'}</p>
            </div>

            <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-4">
              {editable && (
                <>
                  <button type="button" className="btn btn-secondary" disabled={busy !== null} onClick={() => act('regenerate')}>
                    {busy === 'regenerate' ? 'Regenerating…' : 'Regenerate draft'}
                  </button>
                  <button type="button" className="btn btn-secondary" disabled={busy !== null} onClick={() => act('save', { subject, body })}>
                    {busy === 'save' ? 'Saving…' : 'Save draft'}
                  </button>
                  <button type="button" className="btn btn-primary" disabled={busy !== null} onClick={() => act('submit')}>
                    {busy === 'submit' ? 'Submitting…' : 'Submit for approval'}
                  </button>
                </>
              )}
              {followup.status === 'approved' && (
                <>
                  {mailto && <a href={mailto} className="btn btn-primary">Open in email app</a>}
                  <button type="button" className="btn btn-secondary" onClick={copyEmail}>{copied ? 'Copied' : 'Copy email'}</button>
                </>
              )}
            </div>

            {followup.status === 'pending_approval' && !canReview && (
              <p className="text-sm text-slate-500">Waiting for manager approval. This draft is locked while it is under review.</p>
            )}
          </div>

          {canReview && (
            <div className="card space-y-4">
              <h2 className="text-base font-semibold">Manager review</h2>
              <label className="block">
                <span className="label">Review note (optional)</span>
                <textarea className="input" rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
              </label>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn btn-primary" disabled={busy !== null} onClick={() => act('approve', { note })}>Approve</button>
                <button type="button" className="btn btn-danger" disabled={busy !== null} onClick={() => act('reject', { note })}>Reject</button>
              </div>
            </div>
          )}
        </div>

        <aside className="space-y-6">
          <div className="card">
            <h2 className="mb-3 text-base font-semibold">Recipient</h2>
            {lead ? (
              <dl className="space-y-3 text-sm">
                <div><dt className="text-slate-500">Company</dt><dd className="font-medium text-slate-800">{lead.companyName}</dd></div>
                <div><dt className="text-slate-500">Contact</dt><dd className="font-medium text-slate-800">{lead.contactPerson}</dd></div>
                <div><dt className="text-slate-500">Email</dt><dd className="font-medium text-slate-800">{lead.email}</dd></div>
                <div><dt className="text-slate-500">Industry</dt><dd className="font-medium text-slate-800">{lead.industry}</dd></div>
              </dl>
            ) : (
              <p className="text-sm text-slate-500">The lead for this follow-up is no longer available.</p>
            )}
            {lead && (
              <Link href={`/research?leadId=${lead.id}`} className="mt-4 inline-block text-sm font-medium text-indigo-600 hover:underline">
                View research for this lead
              </Link>
            )}
          </div>

          <div className="card text-sm">
            <h2 className="mb-3 text-base font-semibold">Workflow</h2>
            <p className="text-slate-600">Created by {followup.createdByName}</p>
            {followup.reviewerName && <p className="mt-1 text-slate-600">Reviewed by {followup.reviewerName}</p>}
            {followup.reviewNote && <p className="mt-2 rounded-md bg-slate-50 p-2 text-slate-700">“{followup.reviewNote}”</p>}
            <p className="mt-2 text-xs text-slate-500">Status: {FOLLOWUP_LABEL[followup.status]}</p>
            <Link href="/followups" className="mt-4 inline-block text-sm font-medium text-indigo-600 hover:underline">Back to follow-ups</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
