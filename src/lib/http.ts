import { NextResponse } from 'next/server';
import { ValidationError } from './validation';

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Converts any thrown error into a JSON response with a safe message. */
export function handleError(err: unknown) {
  if (err instanceof ValidationError) {
    return NextResponse.json({ error: err.message, fields: err.fields }, { status: 400 });
  }
  if (err instanceof HttpError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }
  console.error(err);
  return NextResponse.json({ error: 'Unexpected server error' }, { status: 500 });
}
