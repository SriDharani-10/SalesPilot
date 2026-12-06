import { getRepo } from '../data';
import { HttpError } from '../http';
import { parseLeadCreate, parseLeadPatch } from '../validation';
import type { CurrentUser, Lead, LeadQuery } from '../types';
import { logActivity } from './activity';
import { scopeFor } from './guard';

export const listLeads = (u: CurrentUser, q: LeadQuery = {}) => getRepo().listLeads(scopeFor(u), q);

export const findLead = (u: CurrentUser, id: string) => getRepo().getLead(scopeFor(u), id);

export async function getLeadOrThrow(u: CurrentUser, id: string): Promise<Lead> {
  const lead = await findLead(u, id);
  if (!lead) throw new HttpError(404, 'Lead not found');
  return lead;
}

export async function createLead(u: CurrentUser, body: unknown): Promise<Lead> {
  const input = parseLeadCreate(body);
  const lead = await getRepo().createLead(u.id, input);
  await logActivity(u, 'lead_created', `Created lead ${lead.companyName} (${lead.industry}, ${lead.source}).`, {
    id: lead.id,
    name: lead.companyName,
  });
  return lead;
}

export async function updateLead(u: CurrentUser, id: string, body: unknown): Promise<Lead> {
  const patch = parseLeadPatch(body);
  const before = await getLeadOrThrow(u, id);
  const lead = await getRepo().updateLead(scopeFor(u), id, patch);
  if (!lead) throw new HttpError(404, 'Lead not found');
  const description =
    patch.status && patch.status !== before.status
      ? `Changed ${lead.companyName} status from ${before.status} to ${lead.status}.`
      : `Updated lead ${lead.companyName}.`;
  await logActivity(u, 'lead_updated', description, { id: lead.id, name: lead.companyName });
  return lead;
}

export async function deleteLead(u: CurrentUser, id: string): Promise<void> {
  const lead = await getLeadOrThrow(u, id);
  await getRepo().deleteLead(scopeFor(u), id);
  await logActivity(u, 'lead_deleted', `Deleted lead ${lead.companyName}.`, { id: null, name: lead.companyName });
}
