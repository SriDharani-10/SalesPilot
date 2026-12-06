import { NextResponse } from 'next/server';
import { DEMO_ROLE_COOKIE } from '@/lib/auth';
import { isSupabaseConfigured } from '@/lib/config';
import { handleError } from '@/lib/http';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function POST() {
  try {
    if (isSupabaseConfigured()) await createSupabaseServerClient().auth.signOut();
    const res = NextResponse.json({ ok: true });
    res.cookies.delete(DEMO_ROLE_COOKIE);
    return res;
  } catch (err) {
    return handleError(err);
  }
}
