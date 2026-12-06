export type Role = 'salesperson' | 'manager';

export const LEAD_STATUSES = ['New', 'Researching', 'Qualified', 'Contacted', 'Won', 'Lost'] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const LEAD_SOURCES = ['Inbound', 'Outbound', 'Referral', 'Event', 'Partner'] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];

export const INDUSTRIES = [
  'Information Technology', 'Logistics & Transportation', 'Healthcare', 'Financial Services',
  'Retail & E-commerce', 'Education', 'Manufacturing', 'Media & Entertainment', 'Other',
] as const;

export const FOLLOWUP_STATUSES = ['draft', 'pending_approval', 'approved', 'rejected'] as const;
export type FollowupStatus = (typeof FOLLOWUP_STATUSES)[number];

export const ACTIVITY_TYPES = [
  'lead_created', 'lead_updated', 'lead_deleted', 'research_completed', 'product_matched',
  'followup_generated', 'followup_submitted', 'followup_approved', 'followup_rejected',
] as const;
export type ActivityType = (typeof ACTIVITY_TYPES)[number];

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface LeadInput {
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  industry: string;
  requirements: string;
  source: LeadSource;
  status: LeadStatus;
}

export interface Lead extends LeadInput {
  id: string;
  ownerId: string;
  ownerName: string;
  createdAt: string;
  updatedAt: string;
}

export interface LeadQuery {
  q?: string;
  status?: string;
  industry?: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  description: string;
  tags: string[];
}

export interface ProductMatch {
  productId: string;
  productName: string;
  score: number;
  rationale: string;
}

export interface ResearchReport {
  id: string;
  leadId: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  mode: 'ai' | 'demo';
  overview: string;
  needs: string[];
  challenges: string[];
  questions: string[];
  verifiedFacts: string[];
  aiAssumptions: string[];
  missingInfo: string[];
  matches: ProductMatch[];
  warnings: string[];
}
export type ReportInput = Omit<ResearchReport, 'id' | 'createdAt'>;

export interface Followup {
  id: string;
  leadId: string;
  leadName: string;
  createdBy: string;
  createdByName: string;
  subject: string;
  body: string;
  recommendations: string[];
  callToAction: string;
  status: FollowupStatus;
  reviewedBy: string | null;
  reviewerName: string | null;
  reviewNote: string;
  createdAt: string;
  updatedAt: string;
}
export type NewFollowup = Pick<
  Followup,
  'leadId' | 'createdBy' | 'createdByName' | 'subject' | 'body' | 'recommendations' | 'callToAction' | 'status'
>;
export type FollowupPatch = Partial<
  Pick<Followup, 'subject' | 'body' | 'recommendations' | 'callToAction' | 'status' | 'reviewedBy' | 'reviewNote'>
>;

export interface Activity {
  id: string;
  type: ActivityType;
  leadId: string | null;
  leadName: string | null;
  userId: string;
  userName: string;
  description: string;
  createdAt: string;
}
export type NewActivity = Omit<Activity, 'id' | 'createdAt'>;
