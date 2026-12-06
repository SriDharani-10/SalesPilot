import { ValidationError } from './validation';

/** Parses a JSON request body, returning a 400-style error for malformed JSON. */
export async function readJson(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    throw new ValidationError({ body: 'Invalid JSON body' });
  }
}
