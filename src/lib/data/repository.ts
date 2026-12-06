import type {
  Activity, Followup, FollowupPatch, Lead, LeadInput, LeadQuery, NewActivity, NewFollowup,
  Product, ReportInput, ResearchReport,
} from '../types';

/**
 * Data-access contract. `ownerId: null` means "all records" (managers).
 * Two implementations: Supabase (production) and in-memory (demo mode).
 */
export interface Repository {
  listLeads(ownerId: string | null, q: LeadQuery): Promise<Lead[]>;
  getLead(ownerId: string | null, id: string): Promise<Lead | null>;
  createLead(ownerId: string, input: LeadInput): Promise<Lead>;
  updateLead(ownerId: string | null, id: string, patch: Partial<LeadInput>): Promise<Lead | null>;
  deleteLead(ownerId: string | null, id: string): Promise<boolean>;

  listProducts(): Promise<Product[]>;

  saveReport(input: ReportInput): Promise<ResearchReport>;
  latestReport(leadId: string): Promise<ResearchReport | null>;
  reportedLeadIds(): Promise<string[]>;

  listFollowups(ownerId: string | null, status?: string): Promise<Followup[]>;
  getFollowup(ownerId: string | null, id: string): Promise<Followup | null>;
  createFollowup(input: NewFollowup): Promise<Followup>;
  updateFollowup(ownerId: string | null, id: string, patch: FollowupPatch): Promise<Followup | null>;

  addActivity(input: NewActivity): Promise<void>;
  listActivities(userId: string | null, opts: { type?: string; limit: number }): Promise<Activity[]>;
}
