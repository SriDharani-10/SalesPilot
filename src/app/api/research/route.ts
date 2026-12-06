import { NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { handleError } from '@/lib/http';
import { readJson } from '@/lib/read-json';
import { parseLeadIdBody } from '@/lib/validation';
import { runResearch } from '@/lib/services/research';

/** Runs the AI research workflow for one lead and stores the report. */
export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const { leadId } = parseLeadIdBody(await readJson(req));
    const report = await runResearch(user, leadId);
    return NextResponse.json({ report }, { status: 201 });
  } catch (err) {
    return handleError(err);
  }
}
