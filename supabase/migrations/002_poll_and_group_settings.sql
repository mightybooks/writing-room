alter table public.polls
  drop constraint if exists polls_status_check;

alter table public.polls
  add constraint polls_status_check
  check (status in ('open', 'decided', 'notified', 'closed'));

alter table public.polls
  add column if not exists decided_option_id uuid references public.poll_options(id) on delete set null,
  add column if not exists notice text,
  add column if not exists decided_at timestamptz,
  add column if not exists notified_at timestamptz;

alter table public.groups
  add column if not exists bank_name text,
  add column if not exists bank_account text,
  add column if not exists bank_holder text,
  add column if not exists payment_note text;
