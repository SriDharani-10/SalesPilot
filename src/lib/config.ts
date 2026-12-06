/** True when Supabase env vars are set. Otherwise the app runs in demo mode with in-memory data. */
export const isSupabaseConfigured = (): boolean =>
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

/** True when a live OpenAI-compatible AI provider is configured. Otherwise demo AI is used. */
export const isAiConfigured = (): boolean =>
  Boolean(process.env.AI_BASE_URL && process.env.AI_API_KEY && process.env.AI_MODEL);
