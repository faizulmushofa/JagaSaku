-- Dataset log table for future self-hosted LLM fine-tuning (JSONL export).
-- DDL only: no seed data inserted.
-- Strip PII (name, email, phone) before exporting rows for training.

create table if not exists public.ai_training_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  session_id uuid references public.chat_sessions (id) on delete set null,
  provider text not null,
  model text not null,
  ai_tone text not null check (ai_tone in ('strict', 'adaptive', 'concise')),
  user_message text not null,
  context_snapshot_json jsonb not null,
  assistant_reply text not null,
  predicted_drafts_json jsonb,
  final_drafts_json jsonb,
  draft_action text check (draft_action in ('saved', 'edited_and_saved', 'discarded', 'none')),
  created_at timestamptz not null default now()
);

create index if not exists idx_ai_training_logs_action on public.ai_training_logs (draft_action, created_at desc);

alter table public.ai_training_logs enable row level security;

-- Users can only insert their own anonymized training logs; reads/exports stay server-only (service_role).
create policy "ai_training_logs_owner_insert" on public.ai_training_logs
  for insert with check (auth.uid() = user_id);
