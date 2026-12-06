import { getRepo } from '../data';
import type { ActivityType, CurrentUser } from '../types';
import { scopeFor } from './guard';

export async function logActivity(
  user: CurrentUser,
  type: ActivityType,
  description: string,
  lead?: { id: string | null; name: string },
) {
  await getRepo().addActivity({
    type,
    description,
    leadId: lead?.id ?? null,
    leadName: lead?.name ?? null,
    userId: user.id,
    userName: user.name,
  });
}

export const listActivities = (user: CurrentUser, opts: { type?: string; limit?: number } = {}) =>
  getRepo().listActivities(scopeFor(user), { type: opts.type, limit: opts.limit ?? 50 });
