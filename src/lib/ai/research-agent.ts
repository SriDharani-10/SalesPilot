import { isAiConfigured } from '../config';
import type { Lead, Product, ProductMatch, ReportInput } from '../types';
import { generateJson } from './provider';

export type AgentOutput = Omit<ReportInput, 'leadId' | 'createdBy' | 'createdByName'>;

interface Analysis {
  overview: string;
  needs: string[];
  challenges: string[];
  assumptions: string[];
}

const strList = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(0, 6) : [];

/* ---------- Step 1: gather. Only the lead record is verified; no web source is connected. ---------- */
function gatherFacts(lead: Lead): { verifiedFacts: string[]; warnings: string[] } {
  const verifiedFacts = [
    `Company: ${lead.companyName}`,
    `Industry (entered by salesperson): ${lead.industry}`,
    `Primary contact: ${lead.contactPerson}`,
    `Lead source: ${lead.source}`,
    `Current pipeline status: ${lead.status}`,
  ];
  if (lead.requirements) verifiedFacts.push(`Stated requirements: ${lead.requirements}`);
  return {
    verifiedFacts,
    warnings: ['No web research source is connected. Company background (size, locations, tooling) is NOT independently verified.'],
  };
}

/* ---------- Step 2: analyse. AI when configured, otherwise deterministic demo analysis. ---------- */
function demoAnalysis(lead: Lead): Analysis {
  const req = lead.requirements.replace(/^(we|i) (need|want|require|are looking for)\s+(to\s+)?/i, '');
  const shortReq = req.split(/[.;]/)[0].slice(0, 120) || 'a more structured way of working';
  return {
    overview: `${lead.companyName} operates in ${lead.industry}. Based only on the lead record, the stated priority is ${shortReq}. Company size, locations and existing tooling have not been verified.`,
    needs: [
      `A system that addresses: ${shortReq}`,
      `Better visibility and reporting for ${lead.industry.toLowerCase()} operations`,
      'Integration with the tools the team already uses',
    ],
    challenges: [
      'Manual processes that may not scale as the organization grows',
      'Change management and user adoption across teams',
      `Security, access control and compliance expectations typical for ${lead.industry.toLowerCase()}`,
    ],
    assumptions: [
      'The stated requirement is a current and funded priority (not verified).',
      'Existing systems will need to be integrated rather than replaced outright (assumed).',
    ],
  };
}

async function aiAnalysis(lead: Lead, facts: string[]): Promise<Analysis> {
  const raw = await generateJson<Partial<Analysis>>(
    'You are a B2B sales research analyst. Use ONLY the facts provided. Anything not supported by the facts must be listed under "assumptions". Return JSON: {"overview": string (max 3 sentences), "needs": string[] (3-5 items), "challenges": string[] (3-4 items), "assumptions": string[] (2-4 items)}.',
    JSON.stringify({ company: lead.companyName, facts }),
  );
  return {
    overview: typeof raw.overview === 'string' ? raw.overview : '',
    needs: strList(raw.needs),
    challenges: strList(raw.challenges),
    assumptions: strList(raw.assumptions),
  };
}

/* ---------- Step 3: qualification gaps (deterministic, always runs). ---------- */
const QUALIFICATION_CHECKS = [
  { topic: 'Budget', pattern: /budget|cost|spend|price|funding/i, question: 'What budget has been allocated for this initiative?' },
  { topic: 'Timeline', pattern: /timeline|deadline|quarter|q[1-4]\b|next (month|quarter)|before/i, question: 'When do you need the solution live?' },
  { topic: 'Decision makers', pattern: /decision|approv|sign-?off|cfo|cto|cio|procurement/i, question: 'Who else is involved in evaluating and approving this purchase?' },
  { topic: 'Current tools', pattern: /current|existing|legacy|replac|migrat|integrat|manual/i, question: 'Which systems do you use today, and what must the new solution integrate with?' },
  { topic: 'Scale', pattern: /\d[\d,]*\+?\s*\w+/, question: 'How many users, sites or units are in scope?' },
];

function findQualificationGaps(lead: Lead) {
  const missing = QUALIFICATION_CHECKS.filter((c) => !c.pattern.test(lead.requirements));
  return { missingInfo: missing.map((m) => m.topic), questions: missing.map((m) => m.question) };
}

/* ---------- Step 4: product matching (deterministic keyword scoring, explainable). ---------- */
export function matchProducts(lead: Lead, products: Product[]): ProductMatch[] {
  const text = `${lead.requirements} ${lead.industry}`.toLowerCase();
  return products
    .map((product) => ({ product, hits: product.tags.filter((t) => text.includes(t.toLowerCase())) }))
    .filter((r) => r.hits.length > 0)
    .sort((a, b) => b.hits.length - a.hits.length)
    .slice(0, 3)
    .map(({ product, hits }) => ({
      productId: product.id,
      productName: product.name,
      score: Math.min(95, 35 + hits.length * 12),
      rationale: `Matched on ${hits.join(', ')} in the lead's requirements or industry. ${product.description}`,
    }));
}

/* ---------- Orchestration: runs the four steps and returns report content. ---------- */
export async function runResearchAgent(lead: Lead, products: Product[]): Promise<AgentOutput> {
  // Step 1
  const { verifiedFacts, warnings } = gatherFacts(lead);

  // Step 2
  let analysis: Analysis;
  let mode: 'ai' | 'demo' = 'demo';
  if (isAiConfigured()) {
    try {
      analysis = await aiAnalysis(lead, verifiedFacts);
      mode = 'ai';
    } catch (err) {
      warnings.push(`AI analysis failed (${(err as Error).message}). Demo analysis was used instead.`);
      analysis = demoAnalysis(lead);
    }
  } else {
    analysis = demoAnalysis(lead);
    warnings.push('AI provider is not configured, so demo analysis was used. Set AI_BASE_URL, AI_API_KEY and AI_MODEL to enable live analysis.');
  }

  // Step 3
  const gaps = findQualificationGaps(lead);

  // Step 4
  const matches = matchProducts(lead, products);

  return {
    mode,
    overview: analysis.overview,
    needs: analysis.needs,
    challenges: analysis.challenges,
    questions: gaps.questions,
    verifiedFacts,
    aiAssumptions: analysis.assumptions,
    missingInfo: gaps.missingInfo,
    matches,
    warnings,
  };
}
