import { isAiConfigured } from '../config';
import type { Lead, ResearchReport } from '../types';
import { generateJson } from './provider';

export interface FollowupDraft {
  subject: string;
  body: string;
  recommendations: string[];
  callToAction: string;
  warnings: string[];
}

interface Input {
  lead: Lead;
  report: ResearchReport | null;
  senderName: string;
  variant: number;
}

const CTAS = [
  'Book a 30-minute discovery call next week',
  'Reply with a convenient time for a 20-minute walkthrough',
  'Share two or three priorities so I can prepare a tailored demo',
];

const firstName = (full: string) => full.trim().split(/\s+/)[0] || 'there';

function focusOf(lead: Lead): string {
  if (!lead.requirements) return `your ${lead.industry.toLowerCase()} priorities`;
  return lead.requirements
    .split(/[.;]/)[0]
    .replace(/^(we|i) (need|want|require|are looking for)\s+(to\s+)?/i, '')
    .trim()
    .replace(/^(a|an|the)\s+/i, (m) => m.toLowerCase())
    .slice(0, 140);
}

/* Deterministic template used in demo mode (and as fallback). Rotates wording by `variant`. */
function demoDraft({ lead, report, senderName, variant }: Input): FollowupDraft {
  const focus = focusOf(lead);
  const company = lead.companyName;
  const shortFocus = focus.split(/\s+/).slice(0, 5).join(' ');
  const cap = shortFocus.charAt(0).toUpperCase() + shortFocus.slice(1);
  const subjects = [
    `${company}: ${cap}`,
    `Next steps for ${company}`,
    `A practical idea for ${company}`,
  ];
  const openers = [
    'Thank you for taking the time to speak with us.',
    'Following up on our recent conversation.',
    `I enjoyed learning more about what ${company} is building.`,
  ];
  const top = report?.matches[0];
  const productLine = top
    ? `Based on what you described, ${top.productName} looks like a strong fit. ${top.rationale}`
    : 'I would like to understand your priorities a little better before recommending a specific product.';
  const questions = report?.questions.slice(0, 2) ?? [];
  const questionLine = questions.length
    ? `To make sure I recommend the right approach, could you share: ${questions.map((q) => q.replace(/\?$/, '')).join('; ')}?`
    : '';
  const v = variant % subjects.length;

  const body = [
    `Hi ${firstName(lead.contactPerson)},`,
    '',
    openers[v],
    '',
    `From what you shared, ${company} is looking for ${focus}.`,
    '',
    productLine,
    ...(questionLine ? ['', questionLine] : []),
    '',
    'Would you be open to a 30-minute call next week to walk through this and confirm whether it fits?',
    '',
    'Best regards,',
    senderName,
  ].join('\n');

  return {
    subject: subjects[v],
    body,
    recommendations: report?.matches.map((m) => m.productName) ?? [],
    callToAction: CTAS[variant % CTAS.length],
    warnings: [],
  };
}

async function aiDraft(input: Input): Promise<FollowupDraft> {
  const { lead, report, senderName, variant } = input;
  const raw = await generateJson<Partial<FollowupDraft>>(
    'You write concise, professional B2B sales follow-up emails. Use ONLY the facts provided. Do not invent prices, guarantees, dates or customer names. Recommend only products from the provided research matches. Return JSON: {"subject": string (max 80 characters), "body": string (plain text, 120-180 words, signed with the sender name), "recommendations": string[] (product names from the matches), "callToAction": string}.',
    JSON.stringify({
      lead: { company: lead.companyName, contact: lead.contactPerson, industry: lead.industry, requirements: lead.requirements },
      sender: senderName,
      research: report
        ? {
            overview: report.overview,
            needs: report.needs,
            matches: report.matches.map((m) => ({ product: m.productName, rationale: m.rationale })),
          }
        : null,
      note: variant > 0 ? 'Write a fresh angle different from a previous draft.' : '',
    }),
  );
  const fallback = demoDraft(input);
  return {
    subject: typeof raw.subject === 'string' && raw.subject.trim() ? raw.subject.trim() : fallback.subject,
    body: typeof raw.body === 'string' && raw.body.trim() ? raw.body.trim() : fallback.body,
    recommendations: Array.isArray(raw.recommendations)
      ? raw.recommendations.filter((x): x is string => typeof x === 'string')
      : fallback.recommendations,
    callToAction: typeof raw.callToAction === 'string' && raw.callToAction.trim() ? raw.callToAction.trim() : fallback.callToAction,
    warnings: [],
  };
}

export async function runFollowupAgent(input: Input): Promise<FollowupDraft> {
  if (isAiConfigured()) {
    try {
      return await aiDraft(input);
    } catch (err) {
      return { ...demoDraft(input), warnings: [`AI generation failed (${(err as Error).message}). Demo template was used.`] };
    }
  }
  return {
    ...demoDraft(input),
    warnings: ['AI provider is not configured, so the demo template was used. Set AI_BASE_URL, AI_API_KEY and AI_MODEL to enable live drafting.'],
  };
}
