import type { ActivityType, FollowupStatus } from './types';

export const FOLLOWUP_LABEL: Record<FollowupStatus, string> = {
  draft: 'Draft',
  pending_approval: 'Pending approval',
  approved: 'Approved',
  rejected: 'Rejected',
};

export const ACTIVITY_LABEL: Record<ActivityType, string> = {
  lead_created: 'Lead created',
  lead_updated: 'Lead updated',
  lead_deleted: 'Lead deleted',
  research_completed: 'Research completed',
  product_matched: 'Product matched',
  followup_generated: 'Follow-up generated',
  followup_submitted: 'Submitted for approval',
  followup_approved: 'Follow-up approved',
  followup_rejected: 'Follow-up rejected',
};

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' });
