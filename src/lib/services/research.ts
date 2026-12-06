import { runResearchAgent } from '../ai/research-agent';
import { getRepo } from '../data';
import type { CurrentUser, ResearchReport } from '../types';
import { logActivity } from './activity';
import { scopeFor } from './guard';
import { getLeadOrThrow } from './leads';

export const listProducts = () => getRepo().listProducts();

export async function runResearch(u: CurrentUser, leadId: string): Promise<ResearchReport> {
  const lead = await getLeadOrThrow(u, leadId);
  const products = await listProducts();
  const output = await runResearchAgent(lead, products);
  const report = await getRepo().saveReport({
    ...output,
    leadId: lead.id,
    createdBy: u.id,
    createdByName: u.name,
  });

  await logActivity(u, 'research_completed',
    `Research report generated (${output.mode === 'ai' ? 'AI' : 'demo'} mode, ${output.matches.length} product match${output.matches.length === 1 ? '' : 'es'}).`,
    { id: lead.id, name: lead.companyName });
  if (output.matches.length) {
    await logActivity(u, 'product_matched',
      `Matched ${output.matches.map((m) => m.productName).join(', ')} to ${lead.companyName}.`,
      { id: lead.id, name: lead.companyName });
  }
  if (lead.status === 'New') {
    await getRepo().updateLead(scopeFor(u), lead.id, { status: 'Researching' });
  }
  return report;
}

export async function getLatestReport(u: CurrentUser, leadId: string) {
  await getLeadOrThrow(u, leadId);
  return getRepo().latestReport(leadId);
}
