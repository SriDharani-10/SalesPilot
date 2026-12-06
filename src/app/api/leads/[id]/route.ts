import { NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { handleError } from '@/lib/http';
import { readJson } from '@/lib/read-json';
import { deleteLead, getLeadOrThrow, updateLead } from '@/lib/services/leads';

type Ctx = { params: { id: string } };

export async function GET(_req: Request, { params }: Ctx) {
  try {
    const user = await requireUser();
    return NextResponse.json({ lead: await getLeadOrThrow(user, params.id) });
  } catch (err) {
    return handleError(err);
  }
}

export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const user = await requireUser();
    const lead = await updateLead(user, params.id, await readJson(req));
    return NextResponse.json({ lead });
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    const user = await requireUser();
    await deleteLead(user, params.id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleError(err);
  }
}
