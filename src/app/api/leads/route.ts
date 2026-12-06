import { NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { handleError } from '@/lib/http';
import { readJson } from '@/lib/read-json';
import { createLead, listLeads } from '@/lib/services/leads';

export async function GET(req: Request) {
  try {
    const user = await requireUser();
    const url = new URL(req.url);
    const leads = await listLeads(user, {
      q: url.searchParams.get('q') ?? undefined,
      status: url.searchParams.get('status') ?? undefined,
      industry: url.searchParams.get('industry') ?? undefined,
    });
    return NextResponse.json({ leads });
  } catch (err) {
    return handleError(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const lead = await createLead(user, await readJson(req));
    return NextResponse.json({ lead }, { status: 201 });
  } catch (err) {
    return handleError(err);
  }
}
