import { NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { handleError, HttpError } from '@/lib/http';
import { readJson } from '@/lib/read-json';
import { parseFollowupAction } from '@/lib/validation';
import {
  findFollowup, regenerateFollowup, reviewFollowup, saveDraft, submitForApproval,
} from '@/lib/services/followups';

type Ctx = { params: { id: string } };

export async function GET(_req: Request, { params }: Ctx) {
  try {
    const user = await requireUser();
    const followup = await findFollowup(user, params.id);
    if (!followup) throw new HttpError(404, 'Follow-up not found');
    return NextResponse.json({ followup });
  } catch (err) {
    return handleError(err);
  }
}

/** Single endpoint for editing and review actions: save | regenerate | submit | approve | reject. */
export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const user = await requireUser();
    const action = parseFollowupAction(await readJson(req));
    switch (action.action) {
      case 'save':
        return NextResponse.json({ followup: await saveDraft(user, params.id, action.subject, action.body) });
      case 'regenerate':
        return NextResponse.json(await regenerateFollowup(user, params.id));
      case 'submit':
        return NextResponse.json({ followup: await submitForApproval(user, params.id) });
      case 'approve':
      case 'reject':
        return NextResponse.json({ followup: await reviewFollowup(user, params.id, action.action, action.note) });
      default:
        throw new HttpError(400, 'Unknown action');
    }
  } catch (err) {
    return handleError(err);
  }
}
