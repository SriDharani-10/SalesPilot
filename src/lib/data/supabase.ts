import { createSupabaseServerClient } from '../supabase/server';
import type {
  Activity, Followup, FollowupPatch, Lead, LeadInput, NewActivity, NewFollowup, Product, ReportInput, ResearchReport,
} from '../types';
import type { Repository } from './repository';

/** Supabase implementation. Uses the signed-in user's session, so RLS policies from schema.sql enforce access. */
const db = () => createSupabaseServerClient();

const LEAD_SELECT = '*, owner:users!leads_owner_id_fkey(name)';
const FOLLOW_SELECT =
  '*, lead:leads!followups_lead_id_fkey(company_name), creator:users!followups_created_by_fkey(name), reviewer:users!followups_reviewed_by_fkey(name)';
const REPORT_SELECT = '*, creator:users!research_reports_created_by_fkey(name)';

/* eslint-disable @typescript-eslint/no-explicit-any */
const fail = (error: { message: string } | null) => {
  if (error) throw new Error(error.message);
};

const toLead = (r: any): Lead => ({
  id: r.id, companyName: r.company_name, contactPerson: r.contact_person, email: r.email,
  phone: r.phone ?? '', industry: r.industry, requirements: r.requirements ?? '', source: r.source,
  status: r.status, ownerId: r.owner_id, ownerName: r.owner?.name ?? '',
  createdAt: r.created_at, updatedAt: r.updated_at,
});

const toLeadRow = (p: Partial<LeadInput>) => {
  const row: Record<string, unknown> = {};
  if (p.companyName !== undefined) row.company_name = p.companyName;
  if (p.contactPerson !== undefined) row.contact_person = p.contactPerson;
  if (p.email !== undefined) row.email = p.email;
  if (p.phone !== undefined) row.phone = p.phone;
  if (p.industry !== undefined) row.industry = p.industry;
  if (p.requirements !== undefined) row.requirements = p.requirements;
  if (p.source !== undefined) row.source = p.source;
  if (p.status !== undefined) row.status = p.status;
  return row;
};

const toReport = (r: any): ResearchReport => ({
  id: r.id, leadId: r.lead_id, createdBy: r.created_by, createdByName: r.creator?.name ?? '',
  createdAt: r.created_at, mode: r.mode, overview: r.overview, needs: r.needs, challenges: r.challenges,
  questions: r.questions, verifiedFacts: r.verified_facts, aiAssumptions: r.ai_assumptions,
  missingInfo: r.missing_info, matches: r.matches, warnings: r.warnings,
});

const toFollowup = (r: any): Followup => ({
  id: r.id, leadId: r.lead_id, leadName: r.lead?.company_name ?? '', createdBy: r.created_by,
  createdByName: r.creator?.name ?? '', subject: r.subject, body: r.body, recommendations: r.recommendations,
  callToAction: r.call_to_action, status: r.status, reviewedBy: r.reviewed_by,
  reviewerName: r.reviewer?.name ?? null, reviewNote: r.review_note ?? '',
  createdAt: r.created_at, updatedAt: r.updated_at,
});

const toActivity = (r: any): Activity => ({
  id: r.id, type: r.type, leadId: r.lead_id, leadName: r.lead_name, userId: r.user_id,
  userName: r.user_name, description: r.description, createdAt: r.created_at,
});

export const supabaseRepo: Repository = {
  async listLeads(ownerId, q) {
    let query: any = db().from('leads').select(LEAD_SELECT).order('created_at', { ascending: false });
    if (ownerId) query = query.eq('owner_id', ownerId);
    if (q.status) query = query.eq('status', q.status);
    if (q.industry) query = query.eq('industry', q.industry);
    const term = (q.q ?? '').replace(/[%_,()]/g, ' ').trim();
    if (term) query = query.or(`company_name.ilike.%${term}%,contact_person.ilike.%${term}%,email.ilike.%${term}%`);
    const { data, error } = await query;
    fail(error);
    return (data ?? []).map(toLead);
  },

  async getLead(ownerId, id) {
    let query: any = db().from('leads').select(LEAD_SELECT).eq('id', id);
    if (ownerId) query = query.eq('owner_id', ownerId);
    const { data, error } = await query.maybeSingle();
    fail(error);
    return data ? toLead(data) : null;
  },

  async createLead(ownerId, input) {
    const { data, error } = await db()
      .from('leads')
      .insert({ owner_id: ownerId, ...toLeadRow(input) })
      .select(LEAD_SELECT)
      .single();
    fail(error);
    return toLead(data);
  },

  async updateLead(ownerId, id, patch) {
    let query: any = db().from('leads').update(toLeadRow(patch)).eq('id', id);
    if (ownerId) query = query.eq('owner_id', ownerId);
    const { data, error } = await query.select(LEAD_SELECT).maybeSingle();
    fail(error);
    return data ? toLead(data) : null;
  },

  async deleteLead(ownerId, id) {
    let query: any = db().from('leads').delete().eq('id', id);
    if (ownerId) query = query.eq('owner_id', ownerId);
    const { data, error } = await query.select('id').maybeSingle();
    fail(error);
    return Boolean(data);
  },

  async listProducts(): Promise<Product[]> {
    const { data, error } = await db().from('products').select('id, name, category, description, tags').order('name');
    fail(error);
    return (data ?? []).map((p: any) => ({ id: p.id, name: p.name, category: p.category, description: p.description, tags: p.tags ?? [] }));
  },

  async saveReport(input: ReportInput) {
    const { data, error } = await db()
      .from('research_reports')
      .insert({
        lead_id: input.leadId, created_by: input.createdBy, mode: input.mode, overview: input.overview,
        needs: input.needs, challenges: input.challenges, questions: input.questions,
        verified_facts: input.verifiedFacts, ai_assumptions: input.aiAssumptions, missing_info: input.missingInfo,
        matches: input.matches, warnings: input.warnings,
      })
      .select(REPORT_SELECT)
      .single();
    fail(error);
    return toReport(data);
  },

  async latestReport(leadId) {
    const { data, error } = await db()
      .from('research_reports')
      .select(REPORT_SELECT)
      .eq('lead_id', leadId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    fail(error);
    return data ? toReport(data) : null;
  },

  async reportedLeadIds() {
    const { data, error } = await db().from('research_reports').select('lead_id');
    fail(error);
    return [...new Set((data ?? []).map((r: any) => r.lead_id as string))];
  },

  async listFollowups(ownerId, status) {
    let query: any = db().from('followups').select(FOLLOW_SELECT).order('updated_at', { ascending: false });
    if (ownerId) query = query.eq('created_by', ownerId);
    if (status) query = query.eq('status', status);
    const { data, error } = await query;
    fail(error);
    return (data ?? []).map(toFollowup);
  },

  async getFollowup(ownerId, id) {
    let query: any = db().from('followups').select(FOLLOW_SELECT).eq('id', id);
    if (ownerId) query = query.eq('created_by', ownerId);
    const { data, error } = await query.maybeSingle();
    fail(error);
    return data ? toFollowup(data) : null;
  },

  async createFollowup(input: NewFollowup) {
    const { data, error } = await db()
      .from('followups')
      .insert({
        lead_id: input.leadId, created_by: input.createdBy, subject: input.subject, body: input.body,
        recommendations: input.recommendations, call_to_action: input.callToAction, status: input.status,
      })
      .select(FOLLOW_SELECT)
      .single();
    fail(error);
    return toFollowup(data);
  },

  async updateFollowup(ownerId, id, patch: FollowupPatch) {
    const row: Record<string, unknown> = {};
    if (patch.subject !== undefined) row.subject = patch.subject;
    if (patch.body !== undefined) row.body = patch.body;
    if (patch.recommendations !== undefined) row.recommendations = patch.recommendations;
    if (patch.callToAction !== undefined) row.call_to_action = patch.callToAction;
    if (patch.status !== undefined) row.status = patch.status;
    if (patch.reviewedBy !== undefined) row.reviewed_by = patch.reviewedBy;
    if (patch.reviewNote !== undefined) row.review_note = patch.reviewNote;
    let query: any = db().from('followups').update(row).eq('id', id);
    if (ownerId) query = query.eq('created_by', ownerId);
    const { data, error } = await query.select(FOLLOW_SELECT).maybeSingle();
    fail(error);
    return data ? toFollowup(data) : null;
  },

  async addActivity(input: NewActivity) {
    const { error } = await db().from('activities').insert({
      type: input.type, lead_id: input.leadId, lead_name: input.leadName,
      user_id: input.userId, user_name: input.userName, description: input.description,
    });
    fail(error);
  },

  async listActivities(userId, opts) {
    let query: any = db().from('activities').select('*').order('created_at', { ascending: false }).limit(opts.limit);
    if (userId) query = query.eq('user_id', userId);
    if (opts.type) query = query.eq('type', opts.type);
    const { data, error } = await query;
    fail(error);
    return (data ?? []).map(toActivity);
  },
};
