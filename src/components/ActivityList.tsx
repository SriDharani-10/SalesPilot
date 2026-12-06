import type { Activity } from '@/lib/types';
import { ACTIVITY_LABEL, fmtDate } from '@/lib/labels';

export function ActivityFeed({ items }: { items: Activity[] }) {
  if (items.length === 0) return <p className="text-sm text-slate-500">No activity yet.</p>;
  return (
    <ul className="divide-y divide-slate-100">
      {items.map((a) => (
        <li key={a.id} className="py-3">
          <p className="text-sm font-medium text-slate-800">
            {ACTIVITY_LABEL[a.type]}{a.leadName ? ` · ${a.leadName}` : ''}
          </p>
          <p className="mt-0.5 line-clamp-2 text-sm text-slate-500">{a.description}</p>
          <p className="mt-1 text-xs text-slate-400">{a.userName} · {fmtDate(a.createdAt)}</p>
        </li>
      ))}
    </ul>
  );
}

export function ActivityTable({ items }: { items: Activity[] }) {
  return (
    <table className="min-w-full divide-y divide-slate-200 text-sm">
      <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
        <tr>
          <th className="px-4 py-3">Activity</th>
          <th className="px-4 py-3">Lead</th>
          <th className="px-4 py-3">Description</th>
          <th className="px-4 py-3">User</th>
          <th className="px-4 py-3">When</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {items.map((a) => (
          <tr key={a.id} className="align-top hover:bg-slate-50">
            <td className="px-4 py-3">
              <span className="inline-flex rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">{ACTIVITY_LABEL[a.type]}</span>
            </td>
            <td className="px-4 py-3 font-medium text-slate-800">{a.leadName ?? '—'}</td>
            <td className="px-4 py-3 text-slate-600">{a.description}</td>
            <td className="px-4 py-3 text-slate-600">{a.userName}</td>
            <td className="whitespace-nowrap px-4 py-3 text-slate-500">{fmtDate(a.createdAt)}</td>
          </tr>
        ))}
        {items.length === 0 && (
          <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-500">No activity recorded for this filter.</td></tr>
        )}
      </tbody>
    </table>
  );
}
