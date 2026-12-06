import { randomUUID } from 'crypto';
import type {
  Activity, Followup, Lead, NewActivity, ResearchReport,
} from '../types';
import type { Repository } from './repository';
import { seedState, type MemoryState } from './seed';

/** In-memory store for demo mode. Kept on globalThis so it survives Next.js hot reloads. Resets on server restart. */
type G = typeof globalThis & { __salespilotMemory?: MemoryState };
const store = (): MemoryState => {
  const g = globalThis as G;
  if (!g.__salespilotMemory) g.__salespilotMemory = seedState();
  return g.__salespilotMemory;
};

const now = () => new Date().toISOString();
const nameOf = (userId: string) => store().users.find((u) => u.id === userId)?.name ?? 'Unknown user';
const withOwner = (l: Lead): Lead => ({ ...l, ownerName: nameOf(l.ownerId) });
const withFollowup = (f: Followup): Followup => ({
  ...f,
  createdByName: nameOf(f.createdBy),
  reviewerName: f.reviewedBy ? nameOf(f.reviewedBy) : null,
  leadName: store().leads.find((l) => l.id === f.leadId)?.companyName ?? '',
});
const withReport = (r: ResearchReport): ResearchReport => ({ ...r, createdByName: nameOf(r.createdBy) });

/** Keeps rows owned by `owner`; `owner === null` means no restriction (managers). */
const scoped = <T extends object>(rows: T[], owner: string | null, key: keyof T): T[] =>
  rows.filter((r) => !owner || (r[key] as unknown) === owner);

export const memoryRepo: Repository = {
  async listLeads(ownerId, q) {
    const term = (q.q ?? '').trim().toLowerCase();
    return scoped(store().leads, ownerId, 'ownerId')
      .filter((l) => !q.status || l.status === q.status)
      .filter((l) => !q.industry || l.industry === q.industry)
      .filter((l) => !term || [l.companyName, l.contactPerson, l.email].some((v) => v.toLowerCase().includes(term)))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(withOwner);
  },

  async getLead(ownerId, id) {
    const l = scoped(store().leads, ownerId, 'ownerId').find((x) => x.id === id);
    return l ? withOwner(l) : null;
  },

  async createLead(ownerId, input) {
    const lead: Lead = { ...input, id: randomUUID(), ownerId, ownerName: '', createdAt: now(), updatedAt: now() };
    store().leads.push(lead);
    return withOwner(lead);
  },

  async updateLead(ownerId, id, patch) {
    const l = scoped(store().leads, ownerId, 'ownerId').find((x) => x.id === id);
    if (!l) return null;
    Object.assign(l, patch, { updatedAt: now() });
    return withOwner(l);
  },

  async deleteLead(ownerId, id) {
    const s = store();
    const idx = scoped(s.leads, ownerId, 'ownerId').findIndex((x) => x.id === id);
    if (idx < 0) return false;
    const target = scoped(s.leads, ownerId, 'ownerId')[idx];
    s.leads.splice(s.leads.indexOf(target), 1);
    s.reports = s.reports.filter((r) => r.leadId !== id);
    s.followups = s.followups.filter((f) => f.leadId !== id);
    s.activities.forEach((a) => { if (a.leadId === id) a.leadId = null; });
    return true;
  },

  async listProducts() {
    return store().products;
  },

  async saveReport(input) {
    const r: ResearchReport = { ...input, id: randomUUID(), createdAt: now() };
    store().reports.push(r);
    return withReport(r);
  },

  async latestReport(leadId) {
    const r = store().reports
      .filter((x) => x.leadId === leadId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
    return r ? withReport(r) : null;
  },

  async reportedLeadIds() {
    return [...new Set(store().reports.map((r) => r.leadId))];
  },

  async listFollowups(ownerId, status) {
    return scoped(store().followups, ownerId, 'createdBy')
      .filter((f) => !status || f.status === status)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map(withFollowup);
  },

  async getFollowup(ownerId, id) {
    const f = scoped(store().followups, ownerId, 'createdBy').find((x) => x.id === id);
    return f ? withFollowup(f) : null;
  },

  async createFollowup(input) {
    const f: Followup = {
      ...input, id: randomUUID(), leadName: '', reviewedBy: null, reviewerName: null,
      reviewNote: '', createdAt: now(), updatedAt: now(),
    };
    store().followups.push(f);
    return withFollowup(f);
  },

  async updateFollowup(ownerId, id, patch) {
    const f = scoped(store().followups, ownerId, 'createdBy').find((x) => x.id === id);
    if (!f) return null;
    Object.assign(f, patch, { updatedAt: now() });
    return withFollowup(f);
  },

  async addActivity(input: NewActivity) {
    const a: Activity = { ...input, id: randomUUID(), createdAt: now() };
    store().activities.push(a);
  },

  async listActivities(userId, opts) {
    return scoped(store().activities, userId, 'userId')
      .filter((a) => !opts.type || a.type === opts.type)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, opts.limit);
  },
};
