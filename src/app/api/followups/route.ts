import { NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { handleError } from '@/lib/http';
import { readJson } from '@/lib/read-json';
import { FOLLOWUP_STATUSES, type FollowupStatus } from '@/lib/types';
import { parseLeadIdBody } from '@/lib/validation';
import { generateFollowup, listFollowups } from '@/lib/services/followups';

export async function GET(req: Request) {
  try {
    const user = await requireUser();
    const status = new URL(req.url).searchParams.get('status') ?? '';
    const valid = (FOLLOWUP_STATUSES as readonly string[]).includes(status) ? (status as FollowupStatus) : undefined;
    return NextResponse.json({ followups: await listFollowups(user, valid) });
  } catch (err) {
    return handleError(err);
  }
}

/** Generates a follow-up draft (status: draft) from the lead and its latest research. Never sends email. */
export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const { leadId } = parseLeadIdBody(await readJson(req));
    const result = await generateFollowup(user, leadId);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return handleError(err);
  }
}
