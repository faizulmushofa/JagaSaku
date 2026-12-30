-- JagaSaku core schema (DDL only — no seed data inserted).
-- Uses integer Rupiah (bigint) to avoid floating-point errors.
-- Every user-owned table enables Row Level Security (RLS).

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) >= 2),
  email text not null,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  balance_int bigint not null default 0,
  is_default boolean not null default false,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.pockets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  type text not null check (type in ('unallocated', 'spending', 'protected')),
  balance_int bigint not null default 0,
  allocated_int bigint,
  target_int bigint,
  deadline_date date,
  duration_days integer check (duration_days is null or duration_days > 0),
  warn_pct integer not null default 75 check (warn_pct between 1 and 99),
  critical_pct integer not null default 100 check (critical_pct between 1 and 200),
  icon text not null default 'wallet' check (icon in ('restaurant', 'local_gas_station', 'savings', 'home', 'wallet')),
  sort_order integer not null default 0,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  type text not null check (type in ('income', 'expense', 'pocket_transfer', 'account_transfer', 'adjustment')),
  amount_int bigint not null check (amount_int > 0),
  account_id uuid not null references public.accounts (id) on delete restrict,
  pocket_id uuid not null references public.pockets (id) on delete restrict,
  to_account_id uuid references public.accounts (id) on delete restrict,
  to_pocket_id uuid references public.pockets (id) on delete restrict,
  title text not null,
  note text,
  source text not null default 'manual' check (source in ('manual', 'ai', 'ocr', 'reconcile')),
  date_key date not null default current_date,
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.chat_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.chat_sessions (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  text text not null,
  attachment_url text,
  drafts_json jsonb,
  saved boolean not null default false,
  impact_note text,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  entity_type text not null check (entity_type in ('transaction', 'pocket', 'account')),
  entity_id uuid not null,
  action text not null check (action in ('create', 'update', 'delete')),
  before_json jsonb,
  after_json jsonb,
  summary text,
  created_at timestamptz not null default now()
);

create table if not exists public.user_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  warn_pct integer not null default 75 check (warn_pct between 50 and 95),
  critical_pct integer not null default 100 check (critical_pct between 80 and 200),
  quiet_hours text not null default '22:00–07:00',
  ai_tone text not null default 'strict' check (ai_tone in ('strict', 'adaptive', 'concise')),
  hide_balance boolean not null default false,
  ai_context_summary text not null default '',
  updated_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_accounts_user_id on public.accounts (user_id);
create index if not exists idx_pockets_user_id on public.pockets (user_id);
create unique index if not exists idx_pockets_one_unallocated on public.pockets (user_id)
  where type = 'unallocated' and archived_at is null;
create index if not exists idx_transactions_user_date on public.transactions (user_id, date_key desc, created_at desc);
create index if not exists idx_transactions_pocket_id on public.transactions (pocket_id);
create index if not exists idx_chat_sessions_user_updated on public.chat_sessions (user_id, updated_at desc);
create index if not exists idx_chat_messages_session on public.chat_messages (session_id, created_at asc);
create index if not exists idx_audit_logs_user_created on public.audit_logs (user_id, created_at desc);

-- Row Level Security (strict owner isolation)
alter table public.profiles enable row level security;
alter table public.accounts enable row level security;
alter table public.pockets enable row level security;
alter table public.transactions enable row level security;
alter table public.chat_sessions enable row level security;
alter table public.chat_messages enable row level security;
alter table public.audit_logs enable row level security;
alter table public.user_settings enable row level security;

create policy "profiles_owner_all" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "accounts_owner_all" on public.accounts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "pockets_owner_all" on public.pockets
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "transactions_owner_all" on public.transactions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "chat_sessions_owner_all" on public.chat_sessions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "chat_messages_owner_all" on public.chat_messages
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "audit_logs_owner_select" on public.audit_logs
  for select using (auth.uid() = user_id);

create policy "audit_logs_owner_insert" on public.audit_logs
  for insert with check (auth.uid() = user_id);

create policy "user_settings_owner_all" on public.user_settings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
