import { NextResponse } from 'next/server';
import { DEMO_ROLE_COOKIE } from '@/lib/auth';
import { isSupabaseConfigured } from '@/lib/config';
import { handleError, HttpError } from '@/lib/http';
import { readJson } from '@/lib/read-json';

/** Demo mode only: switches between the demo salesperson and manager. Disabled when Supabase is configured. */
export async function POST(req: Request) {
  try {
    if (isSupabaseConfigured()) throw new HttpError(404, 'Not found');
    const body = (await readJson(req)) as { role?: string };
    const role = body.role === 'manager' ? 'manager' : 'salesperson';
    const res = NextResponse.json({ ok: true, role });
    res.cookies.set(DEMO_ROLE_COOKIE, role, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 7 });
    return res;
  } catch (err) {
    return handleError(err);
  }
}
