import { HttpError } from '../http';
import type { CurrentUser } from '../types';

/** Salespeople are scoped to their own records; managers see everything (null = no owner filter). */
export const scopeFor = (u: CurrentUser): string | null => (u.role === 'manager' ? null : u.id);

export function requireManager(u: CurrentUser) {
  if (u.role !== 'manager') throw new HttpError(403, 'Only managers can perform this action');
}
