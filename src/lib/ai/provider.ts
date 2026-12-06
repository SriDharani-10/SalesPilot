/**
 * Minimal client for any OpenAI-compatible /chat/completions endpoint
 * (Groq, Gemini OpenAI endpoint, OpenRouter, Ollama, etc.). Configured via env vars only.
 */
export async function generateJson<T>(system: string, user: string): Promise<T> {
  const base = (process.env.AI_BASE_URL ?? '').replace(/\/$/, '');
  const res = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.AI_API_KEY}` },
    body: JSON.stringify({
      model: process.env.AI_MODEL,
      temperature: 0.3,
      messages: [
        { role: 'system', content: `${system}\nRespond with a single JSON object only, no markdown.` },
        { role: 'user', content: user },
      ],
    }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`AI provider returned HTTP ${res.status}`);
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const text = data.choices?.[0]?.message?.content ?? '';
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('AI response did not contain JSON');
  return JSON.parse(match[0]) as T;
}
