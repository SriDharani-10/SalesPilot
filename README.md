# SalesPilot — AI-Powered Sales Lead Research & Follow-up Workspace

Next.js (App Router) + TypeScript + Tailwind + Supabase. Five modules: Dashboard, Lead Management, AI Research Workspace, AI Follow-up Workspace, and Activity History.

It runs **out of the box in demo mode** with no accounts or API keys. Add Supabase and/or an AI provider later through environment variables.

## 1. Install and run (demo mode)

```bash
npm install
cp .env.example .env.local     # leave the values empty for demo mode
npm run dev                    # http://localhost:3000
```

On the sign-in page, choose **Salesperson** or **Manager**. Demo data lives in memory and resets when the server restarts.

Other commands: `npm run build`, `npm start`, `npm run typecheck`.

## 2. Switch on Supabase (production mode)

1. Create a project at supabase.com.
2. In **SQL Editor**, run `supabase/schema.sql`, then `supabase/seed.sql`. The seed adds 7 products and 6 sample leads owned by the first user, so sign up first (step 4), then run the seed.
3. In **Authentication → Providers**, keep Email enabled.
4. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `.env.local` (Project Settings → API). Use the **anon** key only. The service-role key is never used by this app.
5. Sign up through the app's sign-in form (or Supabase Auth). New users are created as **salesperson**.
6. Promote a manager by running in SQL:
   ```sql
   update public.users set role = 'manager' where email = 'you@company.com';
   ```
7. Restart `npm run dev`. The sign-in page now shows email and password.

Row Level Security enforces access in the database:
- Salespeople see and manage only their own leads, reports and follow-ups.
- Managers see everything and can approve or reject follow-ups.
- Salespeople can edit only their own drafts and rejected drafts. Pending or approved items are locked.

## 3. Enable live AI (optional, free tiers available)

Any OpenAI-compatible chat endpoint works. Set the three variables in `.env.local`:

| Provider | `AI_BASE_URL` |
|---|---|
| Groq | `https://api.groq.com/openai/v1` |
| Google Gemini (OpenAI-compatible) | `https://generativelanguage.googleapis.com/v1beta/openai` |
| OpenRouter | `https://openrouter.ai/api/v1` |
| Ollama (local) | `http://localhost:11434/v1` |

Set `AI_API_KEY` and `AI_MODEL` to a model your provider offers on its free tier. Model names change often, so check the provider's current list.

If the key is missing or a call fails, the app falls back to demo analysis and labels it in the UI.

## 4. How the AI workflows work

**Research agent** (`src/lib/ai/research-agent.ts`) runs four steps:
1. **Gather:** collects verified facts from the lead record only.
2. **Analyse:** writes the overview, needs, challenges and assumptions. This uses AI when configured, otherwise demo logic.
3. **Qualify:** checks which of budget, timeline, decision makers, current tools and scale are missing, and generates questions for each gap.
4. **Match:** scores catalog products by keyword overlap with the requirements, and explains each match.

The report is saved to `research_reports`. The UI separates **Verified facts** from **AI-generated** content and **Assumptions to validate**.

**Follow-up agent** (`src/lib/ai/followup-agent.ts`) produces a subject, body, product recommendations and a call to action. Regenerating rotates the angle. Drafts start as `draft`, then move through `pending_approval` → `approved` or `rejected`. **Nothing is sent automatically.** Approved drafts open in the user's own email app or can be copied.

**Web research:** no web search source is connected. The app does not browse the internet and says so in every report.

## 5. Project structure

```
src/
  app/                    Pages (App Router) and API routes
    (app)/                Authenticated shell: dashboard, leads, research, followups, activity
    api/                  REST-style routes: leads, research, followups, auth
  components/             Reusable UI (tables, modals, editors, badges)
  lib/
    services/             Business rules and permissions (leads, research, followups, activity)
    data/                 Repository interface + Supabase and in-memory implementations
    ai/                   Research and follow-up agents, OpenAI-compatible provider
    supabase/             Server and browser clients (anon key + user session only)
    validation.ts         Input validation for every write
supabase/
  schema.sql              Tables, indexes, triggers, RLS policies
  seed.sql                Sample products and leads
```

## 6. Security notes

- Credentials come from environment variables only. `.env.local` is git-ignored.
- Every write endpoint checks the signed-in user and validates input.
- Managers-only actions are enforced in the service layer and in RLS.
- Sign-up cannot grant the manager role. Only an admin can promote a user.

## 7. Known limitations

- The Supabase path is written against the official `@supabase/ssr` API and the schema above, but it has not been run against a live project. Run the SQL, sign in, and check the first workflow.
- Product matching is keyword-based, not semantic. Its scores are labelled as keyword match scores.
- Company research is limited to the lead record and the AI model's general knowledge, which is flagged as unverified. Connecting a search provider would add verified web sources.
- The follow-up drafts are stored in a `followups` table, which is one table beyond the five listed in the brief.
