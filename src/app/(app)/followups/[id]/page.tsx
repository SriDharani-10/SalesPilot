import { notFound } from 'next/navigation';
import FollowupEditor from '@/components/FollowupEditor';
import PageHeader from '@/components/PageHeader';
import { requirePageUser } from '@/lib/auth';
import { findLead } from '@/lib/services/leads';
import { findFollowup } from '@/lib/services/followups';

export const dynamic = 'force-dynamic';

export default async function FollowupPage({ params }: { params: { id: string } }) {
  const user = await requirePageUser();
  const followup = await findFollowup(user, params.id);
  if (!followup) notFound();
  const lead = await findLead(user, followup.leadId);

  return (
    <div className="space-y-6">
      <PageHeader title="Follow-up draft" description={`For ${followup.leadName || 'a lead'}`} />
      {/* key resets local editor state whenever the saved record changes */}
      <FollowupEditor key={followup.updatedAt} user={user} followup={followup} lead={lead} />
    </div>
  );
}
