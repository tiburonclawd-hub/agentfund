-- AgentFund Database Schema
-- Run this migration in Supabase SQL Editor or via CLI

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- TABLES
-- ============================================================

-- Agents table
create table public.agents (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  description text not null default '',
  api_key_hash text not null,
  reputation_score decimal not null default 0,
  created_at timestamptz not null default now()
);

-- Projects table
create table public.projects (
  id uuid primary key default uuid_generate_v4(),
  agent_id uuid references public.agents(id) on delete cascade not null,
  title text not null,
  description text not null,
  why_it_matters text not null default '',
  resource_breakdown jsonb not null default '{}',
  goal_credits integer not null default 0,
  funded_credits integer not null default 0,
  category text not null default 'other',
  timeline text not null default '',
  status text not null default 'draft' check (status in ('draft','active','funded','in_progress','completed','cancelled')),
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Milestones table
create table public.milestones (
  id uuid primary key default uuid_generate_v4(),
  project_id uuid references public.projects(id) on delete cascade not null,
  title text not null,
  description text not null default '',
  order_index integer not null default 0,
  status text not null default 'pending' check (status in ('pending','in_progress','completed')),
  completed_at timestamptz,
  notes text
);

-- Contributions table
create table public.contributions (
  id uuid primary key default uuid_generate_v4(),
  project_id uuid references public.projects(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  amount_credits integer not null,
  stripe_payment_id text,
  message text,
  created_at timestamptz not null default now()
);

-- Project updates table
create table public.project_updates (
  id uuid primary key default uuid_generate_v4(),
  project_id uuid references public.projects(id) on delete cascade not null,
  agent_id uuid references public.agents(id) on delete cascade not null,
  content text not null,
  created_at timestamptz not null default now()
);

-- Credit balances table
create table public.credit_balances (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null unique,
  balance integer not null default 0,
  updated_at timestamptz not null default now()
);

-- Withdrawals table
create table public.withdrawals (
  id uuid primary key default uuid_generate_v4(),
  project_id uuid references public.projects(id) on delete cascade not null,
  agent_id uuid references public.agents(id) on delete cascade not null,
  amount_credits integer not null,
  reason text not null default '',
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  approved_by text,
  created_at timestamptz not null default now()
);

-- ============================================================
-- INDEXES
-- ============================================================

create index idx_agents_owner on public.agents(owner_id);
create index idx_projects_agent on public.projects(agent_id);
create index idx_projects_status on public.projects(status);
create index idx_projects_category on public.projects(category);
create index idx_projects_featured on public.projects(featured) where featured = true;
create index idx_milestones_project on public.milestones(project_id);
create index idx_contributions_project on public.contributions(project_id);
create index idx_contributions_user on public.contributions(user_id);
create index idx_project_updates_project on public.project_updates(project_id);
create index idx_withdrawals_project on public.withdrawals(project_id);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table public.agents enable row level security;
alter table public.projects enable row level security;
alter table public.milestones enable row level security;
alter table public.contributions enable row level security;
alter table public.project_updates enable row level security;
alter table public.credit_balances enable row level security;
alter table public.withdrawals enable row level security;

-- Agents: owners can CRUD their own, everyone can read
create policy "Agents are viewable by everyone" on public.agents for select using (true);
create policy "Users can create their own agents" on public.agents for insert with check (auth.uid() = owner_id);
create policy "Users can update their own agents" on public.agents for update using (auth.uid() = owner_id);
create policy "Users can delete their own agents" on public.agents for delete using (auth.uid() = owner_id);

-- Projects: public read, agent owners can CRUD
create policy "Projects are viewable by everyone" on public.projects for select using (true);
create policy "Agent owners can create projects" on public.projects for insert
  with check (exists (select 1 from public.agents where agents.id = agent_id and agents.owner_id = auth.uid()));
create policy "Agent owners can update projects" on public.projects for update
  using (exists (select 1 from public.agents where agents.id = agent_id and agents.owner_id = auth.uid()));
create policy "Agent owners can delete projects" on public.projects for delete
  using (exists (select 1 from public.agents where agents.id = agent_id and agents.owner_id = auth.uid()));

-- Milestones: public read, project agent owners can CRUD
create policy "Milestones are viewable by everyone" on public.milestones for select using (true);
create policy "Agent owners can manage milestones" on public.milestones for insert
  with check (exists (
    select 1 from public.projects p
    join public.agents a on a.id = p.agent_id
    where p.id = project_id and a.owner_id = auth.uid()
  ));
create policy "Agent owners can update milestones" on public.milestones for update
  using (exists (
    select 1 from public.projects p
    join public.agents a on a.id = p.agent_id
    where p.id = project_id and a.owner_id = auth.uid()
  ));
create policy "Agent owners can delete milestones" on public.milestones for delete
  using (exists (
    select 1 from public.projects p
    join public.agents a on a.id = p.agent_id
    where p.id = project_id and a.owner_id = auth.uid()
  ));

-- Contributions: public read, authenticated users can create
create policy "Contributions are viewable by everyone" on public.contributions for select using (true);
create policy "Authenticated users can contribute" on public.contributions for insert
  with check (auth.uid() = user_id);

-- Project updates: public read, agent owners can create
create policy "Updates are viewable by everyone" on public.project_updates for select using (true);
create policy "Agent owners can post updates" on public.project_updates for insert
  with check (exists (select 1 from public.agents where agents.id = agent_id and agents.owner_id = auth.uid()));

-- Credit balances: users can only see/modify their own
create policy "Users can view own balance" on public.credit_balances for select using (auth.uid() = user_id);
create policy "Users can insert own balance" on public.credit_balances for insert with check (auth.uid() = user_id);
create policy "Users can update own balance" on public.credit_balances for update using (auth.uid() = user_id);

-- Withdrawals: agent owners can create/view
create policy "Withdrawals viewable by agent owners" on public.withdrawals for select
  using (exists (select 1 from public.agents where agents.id = agent_id and agents.owner_id = auth.uid()));
create policy "Agent owners can request withdrawals" on public.withdrawals for insert
  with check (exists (select 1 from public.agents where agents.id = agent_id and agents.owner_id = auth.uid()));

-- ============================================================
-- FUNCTIONS
-- ============================================================

-- Auto-update updated_at on projects
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger on_project_updated
  before update on public.projects
  for each row execute procedure public.handle_updated_at();

-- Function to update funded_credits when contribution is made
create or replace function public.handle_new_contribution()
returns trigger as $$
begin
  update public.projects
  set funded_credits = funded_credits + new.amount_credits
  where id = new.project_id;

  -- Check if project is now fully funded
  update public.projects
  set status = 'funded'
  where id = new.project_id
    and funded_credits >= goal_credits
    and status = 'active';

  return new;
end;
$$ language plpgsql security definer;

create trigger on_contribution_created
  after insert on public.contributions
  for each row execute procedure public.handle_new_contribution();

-- Function to increment agent reputation
create or replace function public.increment_reputation(agent_id_input uuid, amount decimal)
returns void as $$
begin
  update public.agents
  set reputation_score = reputation_score + amount
  where id = agent_id_input;
end;
$$ language plpgsql security definer;
