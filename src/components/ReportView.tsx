import type { ReactNode } from 'react';
import type { ResearchReport } from '@/lib/types';
import { fmtDate } from '@/lib/labels';

function Section({ title, tag, tone = 'slate', children }: { title: string; tag: string; tone?: 'slate' | 'emerald' | 'amber'; children: ReactNode }) {
  const tagTone = { slate: 'bg-slate-100 text-slate-600', emerald: 'bg-emerald-50 text-emerald-700', amber: 'bg-amber-50 text-amber-700' }[tone];
  return (
    <section className="card">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${tagTone}`}>{tag}</span>
      </div>
      {children}
    </section>
  );
}

const List = ({ items }: { items: string[] }) =>
  items.length ? (
    <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700">{items.map((i) => <li key={i}>{i}</li>)}</ul>
  ) : (
    <p className="text-sm text-slate-500">Nothing identified.</p>
  );

export default function ReportView({ report }: { report: ResearchReport }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <span className={`rounded-full px-2 py-0.5 font-medium ${report.mode === 'ai' ? 'bg-violet-50 text-violet-700' : 'bg-amber-50 text-amber-700'}`}>
          {report.mode === 'ai' ? 'AI analysis' : 'Demo analysis'}
        </span>
        <span>Generated {fmtDate(report.createdAt)} by {report.createdByName}</span>
      </div>

      {report.warnings.length > 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          {report.warnings.map((w) => <p key={w}>{w}</p>)}
        </div>
      )}

      <Section title="Company overview" tag="AI-generated, verify before use" tone="amber">
        <p className="text-sm leading-relaxed text-slate-700">{report.overview}</p>
      </Section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Verified facts" tag="From lead record" tone="emerald">
          <List items={report.verifiedFacts} />
        </Section>
        <Section title="Assumptions to validate" tag="AI assumption" tone="amber">
          <List items={report.aiAssumptions} />
        </Section>
        <Section title="Business needs" tag="AI-generated">
          <List items={report.needs} />
        </Section>
        <Section title="Potential challenges" tag="AI-generated">
          <List items={report.challenges} />
        </Section>
      </div>

      <section className="card">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-900">Recommended products</h3>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">Keyword match score</span>
        </div>
        {report.matches.length === 0 ? (
          <p className="text-sm text-slate-500">No catalog product matched the stated requirements.</p>
        ) : (
          <div className="space-y-4">
            {report.matches.map((m) => (
              <div key={m.productId} className="rounded-lg border border-slate-200 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium text-slate-900">{m.productName}</p>
                  <span className="text-sm font-semibold text-indigo-600">{m.score}%</span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-slate-100" aria-hidden>
                  <div className="h-2 rounded-full bg-indigo-600" style={{ width: `${m.score}%` }} />
                </div>
                <p className="mt-3 text-sm text-slate-600">{m.rationale}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Missing qualification information" tag="Gaps">
          {report.missingInfo.length ? (
            <div className="flex flex-wrap gap-2">
              {report.missingInfo.map((m) => (
                <span key={m} className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-200">{m}</span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No gaps detected in the stated requirements.</p>
          )}
        </Section>
        <Section title="Questions to ask" tag="Discovery">
          <List items={report.questions} />
        </Section>
      </div>
    </div>
  );
}
