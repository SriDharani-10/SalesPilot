import { runFollowupAgent } from '../ai/followup-agent';
import { getRepo } from '../data';
import { HttpError } from '../http';
import type { CurrentUser, Followup, FollowupStatus, Lead } from '../types';
import { logActivity } from './activity';
import { requireManager, scopeFor } from './guard';
import { getLeadOrThrow } from './leads';

/** Creators may edit their own drafts and rejected drafts only. Pending/approved items are locked. */
const isEditable = (u: CurrentUser, f: Followup) =>
  f.createdBy === u.id && (f.status === 'draft' || f.status === 'rejected');

export const listFollowups = (u: CurrentUser, status?: FollowupStatus) => getRepo().listFollowups(scopeFor(u), status);

export const findFollowup = (u: CurrentUser, id: string) => getRepo().getFollowup(scopeFor(u), id);

async function getFollowupOrThrow(u: CurrentUser, id: string): Promise<Followup> {
  const f = await findFollowup(u, id);
  if (!f) throw new HttpError(404, 'Follow-up not found');
  return f;
}

function assertEditable(u: CurrentUser, f: Followup) {
  if (!isEditable(u, f)) throw new HttpError(409, 'This follow-up is locked. Only its creator can edit a draft or rejected follow-up.');
}

async function draftFor(u: CurrentUser, lead: Lead, variant: number) {
  const report = await getRepo().latestReport(lead.id);
  return runFollowupAgent({ lead, report, senderName: u.name, variant });
}

export async function generateFollowup(u: CurrentUser, leadId: string) {
  const lead = await getLeadOrThrow(u, leadId);
  const variant = (await getRepo().listFollowups(scopeFor(u))).filter((f) => f.leadId === leadId).length;
  const draft = await draftFor(u, lead, variant);
  const followup = await getRepo().createFollowup({
    leadId: lead.id,
    createdBy: u.id,
    createdByName: u.name,
    subject: draft.subject,
    body: draft.body,
    recommendations: draft.recommendations,
    callToAction: draft.callToAction,
    status: 'draft',
  });
  await logActivity(u, 'followup_generated', `Generated follow-up draft for ${lead.companyName}: "${draft.subject}".`,
    { id: lead.id, name: lead.companyName });
  return { followup, warnings: draft.warnings };
}

export async function regenerateFollowup(u: CurrentUser, id: string) {
  const current = await getFollowupOrThrow(u, id);
  assertEditable(u, current);
  const lead = await getLeadOrThrow(u, current.leadId);
  const draft = await draftFor(u, lead, Date.now() % 3);
  const followup = await getRepo().updateFollowup(scopeFor(u), id, {
    subject: draft.subject,
    body: draft.body,
    recommendations: draft.recommendations,
    callToAction: draft.callToAction,
    status: 'draft',
  });
  if (!followup) throw new HttpError(404, 'Follow-up not found');
  await logActivity(u, 'followup_generated', `Regenerated follow-up draft for ${lead.companyName}.`,
    { id: lead.id, name: lead.companyName });
  return { followup, warnings: draft.warnings };
}

export async function saveDraft(u: CurrentUser, id: string, subject: string, body: string) {
  const current = await getFollowupOrThrow(u, id);
  assertEditable(u, current);
  const followup = await getRepo().updateFollowup(scopeFor(u), id, { subject, body });
  if (!followup) throw new HttpError(404, 'Follow-up not found');
  return followup;
}

export async function submitForApproval(u: CurrentUser, id: string) {
  const current = await getFollowupOrThrow(u, id);
  assertEditable(u, current);
  const followup = await getRepo().updateFollowup(scopeFor(u), id, { status: 'pending_approval', reviewNote: '' });
  if (!followup) throw new HttpError(404, 'Follow-up not found');
  await logActivity(u, 'followup_submitted', `Submitted follow-up "${followup.subject}" for approval.`,
    { id: followup.leadId, name: followup.leadName });
  return followup;
}

export async function reviewFollowup(u: CurrentUser, id: string, decision: 'approve' | 'reject', note: string) {
  requireManager(u);
  const current = await getFollowupOrThrow(u, id);
  if (current.status !== 'pending_approval') throw new HttpError(409, 'Only follow-ups pending approval can be reviewed');
  const approved = decision === 'approve';
  const followup = await getRepo().updateFollowup(null, id, {
    status: approved ? 'approved' : 'rejected',
    reviewedBy: u.id,
    reviewNote: note,
  });
  if (!followup) throw new HttpError(404, 'Follow-up not found');
  await logActivity(u, approved ? 'followup_approved' : 'followup_rejected',
    `${approved ? 'Approved' : 'Rejected'} follow-up "${followup.subject}"${note ? `: ${note}` : '.'}`,
    { id: followup.leadId, name: followup.leadName });
  return followup;
}
