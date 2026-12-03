-- =====================================================================
--  Digital Farewell Book — Supabase schema & security
--  Run this in the Supabase SQL Editor (one time).
-- =====================================================================

-- gen_random_uuid() lives in pgcrypto.
create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- Table
-- ---------------------------------------------------------------------
create table if not exists public.farewell_responses (
  id            uuid        primary key default gen_random_uuid(),
  deep_question text        not null,
  -- The exact reflective question (Field 01) shown to the visitor; nullable
  -- because Field 01 is randomized and older rows predate this column.
  deep_question_prompt text,
  impression    text        not null,
  message       text        not null,
  -- Field 04 is multi-select: one or more of the allowed values.
  takeaway      text[]      not null,
  created_at    timestamptz not null default now(),

  -- Mirror the app's validation at the database level.
  constraint takeaway_allowed check (
    array_length(takeaway, 1) >= 1
    and takeaway <@ array[
      'Tekanan Belajar',
      'Kerjasama',
      'Bahagia',
      'Tanggung Jawab',
      'Keluarga'
    ]::text[]
  ),
  constraint deep_question_len check (char_length(deep_question) between 1 and 2000),
  constraint impression_len    check (char_length(impression)    between 1 and 2000),
  constraint message_len       check (char_length(message)       between 1 and 2000)
);

-- If you created the table with a single-value `takeaway text` column before,
-- migrate it in place instead of recreating:
--
--   alter table public.farewell_responses drop constraint if exists takeaway_allowed;
--   alter table public.farewell_responses
--     alter column takeaway type text[] using array[takeaway];
--   alter table public.farewell_responses add constraint takeaway_allowed check (
--     array_length(takeaway, 1) >= 1
--     and takeaway <@ array['Tekanan Belajar','Kerjasama','Bahagia','Tanggung Jawab','Keluarga']::text[]
--   );

-- If the table already exists from an earlier run, add the new column:
alter table public.farewell_responses
  add column if not exists deep_question_prompt text;

create index if not exists farewell_responses_created_at_idx
  on public.farewell_responses (created_at desc);

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table public.farewell_responses enable row level security;

-- Be explicit about table privileges: the public (anon) role may INSERT,
-- nothing more. The service_role key used by the admin API bypasses RLS.
revoke all on public.farewell_responses from anon, authenticated;
grant  insert on public.farewell_responses to anon, authenticated;

-- Drop old policies if re-running the script.
drop policy if exists "public can insert responses" on public.farewell_responses;

-- Allow anyone to submit a response...
create policy "public can insert responses"
  on public.farewell_responses
  for insert
  to anon, authenticated
  with check (true);

-- ...and intentionally define NO select/update/delete policy for anon or
-- authenticated. Without a SELECT policy the public key cannot read any row,
-- so submissions are write-only for the public. Admin reads go through the
-- service_role key on the server, which is not subject to RLS.
