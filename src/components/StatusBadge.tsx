import type { FollowupStatus, LeadStatus } from '@/lib/types';
import { FOLLOWUP_LABEL } from '@/lib/labels';

const pill = 'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap';

const LEAD_TONE: Record<LeadStatus, string> = {
  New: 'bg-sky-50 text-sky-700 ring-sky-200',
  Researching: 'bg-violet-50 text-violet-700 ring-violet-200',
  Qualified: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Contacted: 'bg-amber-50 text-amber-700 ring-amber-200',
  Won: 'bg-green-100 text-green-800 ring-green-200',
  Lost: 'bg-slate-100 text-slate-600 ring-slate-200',
};

const FOLLOWUP_TONE: Record<FollowupStatus, string> = {
  draft: 'bg-slate-100 text-slate-700 ring-slate-200',
  pending_approval: 'bg-amber-50 text-amber-700 ring-amber-200',
  approved: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  rejected: 'bg-rose-50 text-rose-700 ring-rose-200',
};

export function LeadStatusBadge({ status }: { status: LeadStatus }) {
  return <span className={`${pill} ${LEAD_TONE[status]}`}>{status}</span>;
}

export function FollowupStatusBadge({ status }: { status: FollowupStatus }) {
  return <span className={`${pill} ${FOLLOWUP_TONE[status]}`}>{FOLLOWUP_LABEL[status]}</span>;
}
