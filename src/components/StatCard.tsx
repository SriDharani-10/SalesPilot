import Link from 'next/link';

export default function StatCard({ label, value, href }: { label: string; value: number; href?: string }) {
  const body = (
    <div className="card h-full transition hover:shadow-md">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-slate-900">{value}</p>
    </div>
  );
  return href ? <Link href={href} className="block">{body}</Link> : body;
}
