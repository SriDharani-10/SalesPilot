import { LEAD_SOURCES, LEAD_STATUSES, type LeadInput } from './types';

export class ValidationError extends Error {
  fields: Record<string, string>;
  constructor(fields: Record<string, string>) {
    super('Validation failed');
    this.fields = fields;
  }
}

type Errors = Record<string, string>;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function asObject(body: unknown): Record<string, unknown> {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ValidationError({ body: 'Expected a JSON object' });
  }
  return body as Record<string, unknown>;
}

function finish(errors: Errors) {
  if (Object.keys(errors).length) throw new ValidationError(errors);
}

function text(o: Record<string, unknown>, key: string, max: number, errors: Errors, required = true): string {
  const v = o[key];
  if (v === undefined || v === null || v === '') {
    if (required) errors[key] = 'This field is required';
    return '';
  }
  if (typeof v !== 'string') {
    errors[key] = 'Must be text';
    return '';
  }
  const t = v.trim();
  if (required && !t) errors[key] = 'This field is required';
  else if (t.length > max) errors[key] = `Must be ${max} characters or fewer`;
  return t;
}

function oneOf<T extends string>(o: Record<string, unknown>, key: string, options: readonly T[], errors: Errors): T | undefined {
  const v = o[key];
  if (typeof v === 'string' && (options as readonly string[]).includes(v)) return v as T;
  errors[key] = `Must be one of: ${options.join(', ')}`;
  return undefined;
}

export function parseLeadFields(body: unknown, partial: boolean): Partial<LeadInput> {
  const o = asObject(body);
  const errors: Errors = {};
  const out: Partial<LeadInput> = {};
  const want = (k: string) => !partial || o[k] !== undefined;

  if (want('companyName')) out.companyName = text(o, 'companyName', 120, errors);
  if (want('contactPerson')) out.contactPerson = text(o, 'contactPerson', 120, errors);
  if (want('email')) {
    out.email = text(o, 'email', 160, errors);
    if (out.email && !EMAIL.test(out.email)) errors.email = 'Enter a valid email address';
  }
  if (want('phone')) out.phone = text(o, 'phone', 40, errors, false);
  if (want('industry')) out.industry = text(o, 'industry', 80, errors);
  if (want('requirements')) out.requirements = text(o, 'requirements', 2000, errors, false);
  if (want('source')) out.source = oneOf(o, 'source', LEAD_SOURCES, errors);
  if (want('status')) out.status = oneOf(o, 'status', LEAD_STATUSES, errors);
  finish(errors);
  return out;
}

export function parseLeadCreate(body: unknown): LeadInput {
  return parseLeadFields(body, false) as LeadInput;
}

export function parseLeadPatch(body: unknown): Partial<LeadInput> {
  return parseLeadFields(body, true);
}

export function parseLeadIdBody(body: unknown): { leadId: string } {
  const o = asObject(body);
  const errors: Errors = {};
  const leadId = text(o, 'leadId', 100, errors);
  finish(errors);
  return { leadId };
}

export type FollowupAction =
  | { action: 'save'; subject: string; body: string }
  | { action: 'regenerate' }
  | { action: 'submit' }
  | { action: 'approve' | 'reject'; note: string };

export function parseFollowupAction(body: unknown): FollowupAction {
  const o = asObject(body);
  const errors: Errors = {};
  const action = o.action;

  if (action === 'save') {
    const subject = text(o, 'subject', 200, errors);
    const content = text(o, 'body', 5000, errors);
    finish(errors);
    return { action: 'save', subject, body: content };
  }
  if (action === 'regenerate') return { action: 'regenerate' };
  if (action === 'submit') return { action: 'submit' };
  if (action === 'approve' || action === 'reject') {
    const note = text(o, 'note', 500, errors, false);
    finish(errors);
    return { action, note };
  }
  throw new ValidationError({ action: 'Unknown action' });
}
