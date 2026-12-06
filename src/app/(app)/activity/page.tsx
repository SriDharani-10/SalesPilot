import { ActivityTable } from '@/components/ActivityList';
import PageHeader from '@/components/PageHeader';
import { requirePageUser } from '@/lib/auth';
import { ACTIVITY_LABEL } from '@/lib/labels';
import { ACTIVITY_TYPES, type ActivityType } from '@/lib/types';
import { listActivities } from '@/lib/services/activity';

export const dynamic = 'force-dynamic';

export default async function ActivityPage({ searchParams }: { searchParams: { type?: string } }) {
  const user = await requirePageUser();
  const type = (ACTIVITY_TYPES as readonly string[]).includes(searchParams.type ?? '')
    ? (searchParams.type as ActivityType)
    : undefined;
  const items = await listActivities(user, { type, limit: 100 });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Activity history"
        description="Audit trail of lead intake, AI research runs, product matches and human follow-up approvals."
      />
      <form className="card flex flex-wrap items-end gap-3">
        <div>
          <label className="label" htmlFor="type">Activity type</label>
          <select id="type" name="type" defaultValue={type ?? ''} className="input w-64">
            <option value="">All activity</option>
            {ACTIVITY_TYPES.map((t) => (
              <option key={t} value={t}>{ACTIVITY_LABEL[t]}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn btn-secondary">Apply filter</button>
      </form>
      <div className="card overflow-x-auto p-0">
        <ActivityTable items={items} />
      </div>
    </div>
  );
}
