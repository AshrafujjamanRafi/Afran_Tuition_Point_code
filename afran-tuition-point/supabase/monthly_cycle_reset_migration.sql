-- TORUN'S TUITION POINT — DATE FORMAT SUPPORT AND MONTHLY CYCLE RESET
-- Additive migration for the existing database.
-- Existing attendance, student, schedule, salary and target records are preserved.
-- Safe to run once; IF NOT EXISTS guards make the additive column/table steps repeat-safe.

begin;

create table if not exists public.student_monthly_targets (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete restrict,
  year integer not null check (year between 2000 and 2100),
  month integer not null check (month between 1 and 12),
  target_days integer not null check (target_days between 1 and 31),
  cycle_start_date date,
  cycle_number integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, year, month)
);

alter table public.student_monthly_targets
  add column if not exists cycle_start_date date,
  add column if not exists cycle_number integer not null default 1;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'student_monthly_targets_cycle_number_positive'
      and conrelid = 'public.student_monthly_targets'::regclass
  ) then
    alter table public.student_monthly_targets
      add constraint student_monthly_targets_cycle_number_positive
      check (cycle_number >= 1);
  end if;
end
$$;

-- Keep the monthly target table admin-only.
alter table public.student_monthly_targets enable row level security;

drop policy if exists student_monthly_targets_admin_all
  on public.student_monthly_targets;
create policy student_monthly_targets_admin_all
  on public.student_monthly_targets
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

revoke all on public.student_monthly_targets from anon;
grant select, insert, update, delete
  on public.student_monthly_targets to authenticated;
grant usage on schema public to authenticated;

-- Recreate the activity trigger so cycle resets are recorded in History.
drop trigger if exists student_monthly_targets_log
  on public.student_monthly_targets;
create trigger student_monthly_targets_log
  after insert or update or delete on public.student_monthly_targets
  for each row execute function public.log_change();

commit;
