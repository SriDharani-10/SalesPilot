import { getRepo } from '../data';
import type { CurrentUser } from '../types';
import { scopeFor } from './guard';

/** Live counts derived from the database on every request (pages are force-dynamic). */
export async function getDashboard(u: CurrentUser) {
  const repo = getRepo();
  const scope = scopeFor(u);
  const [leads, reported, pending, activities] = await Promise.all([
    repo.listLeads(scope, {}),
    repo.reportedLeadIds(),
    repo.listFollowups(scope, 'pending_approval'),
    repo.listActivities(scope, { limit: 8 }),
  ]);
  const reportedSet = new Set(reported);
  return {
    totalLeads: leads.length,
    newLeads: leads.filter((l) => l.status === 'New').length,
    researchedLeads: leads.filter((l) => reportedSet.has(l.id)).length,
    pendingApprovals: pending.length,
    recentLeads: leads.slice(0, 5),
    recentActivities: activities,
  };
}
