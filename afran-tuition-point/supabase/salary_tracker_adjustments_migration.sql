-- TORUN'S TUITION POINT — SALARY TRACKER VISIBILITY AND INCOME CORRECTIONS
-- Additive migration for the existing Supabase database.
-- Does not delete students, attendance, salary payments or personal files.

begin;

alter table public.students
  add column if not exists salary_tracker_hidden boolean not null default false;

create table if not exists public.income_adjustments (
  id uuid primary key default gen_random_uuid(),
  year integer not null check (year between 2000 and 2100),
  month integer not null check (month between 1 and 12),
  amount numeric(12,2) not null check (amount <> 0),
  note text not null check (length(trim(note)) > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists income_adjustments_year_month_idx
  on public.income_adjustments(year, month);

alter table public.income_adjustments enable row level security;

drop policy if exists income_adjustments_admin_all
  on public.income_adjustments;
create policy income_adjustments_admin_all
  on public.income_adjustments
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

revoke all on public.income_adjustments from anon;
grant select, insert, update, delete
  on public.income_adjustments to authenticated;
grant usage on schema public to authenticated;

drop trigger if exists income_adjustments_log
  on public.income_adjustments;
create trigger income_adjustments_log
  after insert or update or delete on public.income_adjustments
  for each row execute function public.log_change();

commit;
