-- =====================================================================
-- SalesPilot schema, RLS and helper functions (run once in Supabase SQL editor)
-- =====================================================================
create extension if not exists pgcrypto;

-- ---------- Tables ----------
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  name text not null,
  role text not null default 'salesperson' check (role in ('salesperson', 'manager')),
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  category text not null,
  description text not null,
  tags text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.users(id) on delete cascade,
  company_name text not null check (char_length(company_name) between 1 and 120),
  contact_person text not null,
  email text not null,
  phone text not null default '',
  industry text not null,
  requirements text not null default '',
  source text not null check (source in ('Inbound', 'Outbound', 'Referral', 'Event', 'Partner')),
  status text not null default 'New' check (status in ('New', 'Researching', 'Qualified', 'Contacted', 'Won', 'Lost')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists leads_owner_idx on public.leads(owner_id);
create index if not exists leads_status_idx on public.leads(status);
create index if not exists leads_industry_idx on public.leads(industry);
create index if not exists leads_created_idx on public.leads(created_at desc);

create table if not exists public.research_reports (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  created_by uuid not null references public.users(id),
  mode text not null check (mode in ('ai', 'demo')),
  overview text not null default '',
  needs jsonb not null default '[]'::jsonb,
  challenges jsonb not null default '[]'::jsonb,
  questions jsonb not null default '[]'::jsonb,
  verified_facts jsonb not null default '[]'::jsonb,
  ai_assumptions jsonb not null default '[]'::jsonb,
  missing_info jsonb not null default '[]'::jsonb,
  matches jsonb not null default '[]'::jsonb,
  warnings jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists research_lead_idx on public.research_reports(lead_id, created_at desc);

create table if not exists public.followups (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  created_by uuid not null references public.users(id),
  reviewed_by uuid references public.users(id),
  subject text not null check (char_length(subject) between 1 and 200),
  body text not null default '',
  recommendations jsonb not null default '[]'::jsonb,
  call_to_action text not null default '',
  status text not null default 'draft' check (status in ('draft', 'pending_approval', 'approved', 'rejected')),
  review_note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists followups_status_idx on public.followups(status);
create index if not exists followups_creator_idx on public.followups(created_by);
create index if not exists followups_lead_idx on public.followups(lead_id);

create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in (
    'lead_created', 'lead_updated', 'lead_deleted', 'research_completed', 'product_matched',
    'followup_generated', 'followup_submitted', 'followup_approved', 'followup_rejected')),
  lead_id uuid references public.leads(id) on delete set null,
  lead_name text,
  user_id uuid not null references public.users(id) on delete cascade,
  user_name text not null,
  description text not null,
  created_at timestamptz not null default now()
);
create index if not exists activities_created_idx on public.activities(created_at desc);
create index if not exists activities_user_idx on public.activities(user_id);

-- ---------- Helpers ----------
create or replace function public.is_manager()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'manager');
$$;

-- Creates a profile for every new auth user. Always 'salesperson': managers are promoted
-- by an admin (never from client-supplied signup metadata, which would allow privilege escalation).
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.users (id, email, name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'name', split_part(coalesce(new.email, 'user@local'), '@', 1)),
    'salesperson'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists leads_touch on public.leads;
create trigger leads_touch before update on public.leads
  for each row execute function public.touch_updated_at();

drop trigger if exists followups_touch on public.followups;
create trigger followups_touch before update on public.followups
  for each row execute function public.touch_updated_at();

-- ---------- Row Level Security ----------
alter table public.users enable row level security;
alter table public.products enable row level security;
alter table public.leads enable row level security;
alter table public.research_reports enable row level security;
alter table public.followups enable row level security;
alter table public.activities enable row level security;

-- users: any signed-in user can read names (needed for owner labels); no client writes
drop policy if exists "users_read" on public.users;
create policy "users_read" on public.users for select to authenticated using (true);

-- products: read-only for signed-in users (seed via SQL editor / service role)
drop policy if exists "products_read" on public.products;
create policy "products_read" on public.products for select to authenticated using (true);

-- leads: salespeople see/manage their own; managers see/manage all
drop policy if exists "leads_select" on public.leads;
create policy "leads_select" on public.leads for select to authenticated
  using (owner_id = auth.uid() or public.is_manager());

drop policy if exists "leads_insert" on public.leads;
create policy "leads_insert" on public.leads for insert to authenticated
  with check (owner_id = auth.uid());

drop policy if exists "leads_update" on public.leads;
create policy "leads_update" on public.leads for update to authenticated
  using (owner_id = auth.uid() or public.is_manager())
  with check (owner_id = auth.uid() or public.is_manager());

drop policy if exists "leads_delete" on public.leads;
create policy "leads_delete" on public.leads for delete to authenticated
  using (owner_id = auth.uid() or public.is_manager());

-- research reports: visible when the parent lead is visible
drop policy if exists "research_select" on public.research_reports;
create policy "research_select" on public.research_reports for select to authenticated
  using (exists (select 1 from public.leads l where l.id = lead_id
         and (l.owner_id = auth.uid() or public.is_manager())));

drop policy if exists "research_insert" on public.research_reports;
create policy "research_insert" on public.research_reports for insert to authenticated
  with check (created_by = auth.uid() and exists (select 1 from public.leads l where l.id = lead_id
         and (l.owner_id = auth.uid() or public.is_manager())));

-- follow-ups: creator + managers can read; creator creates; creator edits drafts/rejected,
-- managers approve or reject
drop policy if exists "followups_select" on public.followups;
create policy "followups_select" on public.followups for select to authenticated
  using (created_by = auth.uid() or public.is_manager());

drop policy if exists "followups_insert" on public.followups;
create policy "followups_insert" on public.followups for insert to authenticated
  with check (created_by = auth.uid() and exists (select 1 from public.leads l where l.id = lead_id
         and (l.owner_id = auth.uid() or public.is_manager())));

drop policy if exists "followups_update" on public.followups;
create policy "followups_update" on public.followups for update to authenticated
  using ((created_by = auth.uid() and status in ('draft', 'rejected')) or public.is_manager())
  with check (
    (created_by = auth.uid() and status in ('draft', 'pending_approval', 'rejected'))
    or public.is_manager()
  );

-- activities: users see their own actions, managers see everything; users only write as themselves
drop policy if exists "activities_select" on public.activities;
create policy "activities_select" on public.activities for select to authenticated
  using (user_id = auth.uid() or public.is_manager());

drop policy if exists "activities_insert" on public.activities;
create policy "activities_insert" on public.activities for insert to authenticated
  with check (user_id = auth.uid());

-- To make someone a manager (run as admin):
--   update public.users set role = 'manager' where email = 'manager@yourcompany.com';
