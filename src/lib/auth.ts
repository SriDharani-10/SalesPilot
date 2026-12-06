import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { isSupabaseConfigured } from './config';
import { HttpError } from './http';
import { DEMO_USERS } from './data/seed';
import { createSupabaseServerClient } from './supabase/server';
import type { CurrentUser, Role } from './types';

export const DEMO_ROLE_COOKIE = 'sp_demo_role';

/** Resolves the signed-in user. Demo mode reads a role cookie; Supabase mode reads the auth session. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  if (!isSupabaseConfigured()) {
    const role: Role = cookies().get(DEMO_ROLE_COOKIE)?.value === 'manager' ? 'manager' : 'salesperson';
    return DEMO_USERS[role];
  }
  const supabase = createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const { data: row } = await supabase
    .from('users')
    .select('id, name, email, role')
    .eq('id', auth.user.id)
    .maybeSingle();
  if (!row) return null;
  return { id: row.id, name: row.name, email: row.email, role: row.role as Role };
}

/** For pages: redirects to /login when not signed in. */
export async function requirePageUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  return user;
}

/** For API routes: throws 401 when not signed in. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) throw new HttpError(401, 'Please sign in');
  return user;
}
