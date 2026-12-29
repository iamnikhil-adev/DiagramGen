-- Tables behind saved diagrams, share links and usage limits. Safe to run more than once.

create table if not exists diagrams (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  title text not null,
  prompt text not null,
  code text not null,
  share_id text unique, -- set while the diagram has a public link
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists diagrams_user_idx on diagrams (user_id, updated_at desc);

create table if not exists usage_counters (
  key text primary key,
  count integer not null,
  resets_at timestamptz not null
);
create index if not exists usage_counters_resets_idx on usage_counters (resets_at);
