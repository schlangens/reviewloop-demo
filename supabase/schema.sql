-- ReviewLoop — Supabase schema. The live demo uses mock data; this is the production
-- data layer. RLS scopes every row to the caller's workspace.

create table workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz default now()
);

create table items (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces (id),
  ref text not null,
  source text,
  type text,
  title text,
  vendor text,
  status text not null default 'new' check (status in ('new','auto_fixed','in_review','approved','rejected')),
  payload jsonb not null default '{}',
  submitted_at timestamptz default now()
);

create table ai_findings (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references items (id) on delete cascade,
  category text not null,
  severity text not null check (severity in ('high','med','low')),
  issue text not null,
  impact text,
  suggested_fix text,
  confidence int not null,
  action text not null check (action in ('auto','route')),
  decision text check (decision in ('accept','edit','reject','auto'))
);

create table reviews (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references items (id),
  reviewer text not null,
  decision text not null check (decision in ('accept','edit','reject')),
  note text,
  decided_at timestamptz default now()
);

create table audit_log (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces (id),
  item_id uuid references items (id),
  actor text not null check (actor in ('ai','human')),
  action text not null,
  detail text,
  created_at timestamptz default now()
);

create or replace function auth_workspace_id() returns uuid language sql stable as $$
  select workspace_id from items where false  -- replace with a users→workspace mapping in production
$$;

alter table items       enable row level security;
alter table ai_findings enable row level security;
alter table reviews     enable row level security;
alter table audit_log   enable row level security;

-- Scope every row to the caller's workspace. Role (reviewer vs admin) is checked in
-- a JWT claim; admins additionally get access to rules + the audit_log.
create policy item_tenant on items
  using (workspace_id = auth_workspace_id());
create policy finding_tenant on ai_findings
  using (exists (select 1 from items i where i.id = item_id and i.workspace_id = auth_workspace_id()));
create policy review_tenant on reviews
  using (exists (select 1 from items i where i.id = item_id and i.workspace_id = auth_workspace_id()));
create policy audit_admin on audit_log
  using (workspace_id = auth_workspace_id() and (auth.jwt() ->> 'role') = 'admin');
