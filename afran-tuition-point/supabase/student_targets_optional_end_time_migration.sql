-- TORUN'S TUITION POINT — STUDENT TARGETS, ARCHIVE AND OPTIONAL END TIME
-- Safe additive migration for the existing project.
-- Existing students, attendance, schedules and salary records are preserved.
-- Do not run the original schema.sql again.

begin;

-- Student profile: optional default monthly class target and archive timestamp.
alter table public.students
  add column if not exists monthly_target integer,
  add column if not exists archived_at timestamptz;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'students_monthly_target_range'
      and conrelid = 'public.students'::regclass
  ) then
    alter table public.students
      add constraint students_monthly_target_range
      check (monthly_target is null or monthly_target between 1 and 31);
  end if;
end
$$;

-- Schedule End Time is optional. Existing schedule rows remain unchanged.
alter table public.schedules
  add column if not exists end_time time;

-- Per-student, per-calendar-month target overrides.
create table if not exists public.student_monthly_targets (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete restrict,
  year integer not null check (year between 2000 and 2100),
  month integer not null check (month between 1 and 12),
  target_days integer not null check (target_days between 1 and 31),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, year, month)
);

create index if not exists student_monthly_targets_year_month_idx
  on public.student_monthly_targets(year, month);
create index if not exists student_monthly_targets_student_idx
  on public.student_monthly_targets(student_id);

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

-- Keep monthly target changes in the existing activity history.
drop trigger if exists student_monthly_targets_log
  on public.student_monthly_targets;
create trigger student_monthly_targets_log
  after insert or update or delete on public.student_monthly_targets
  for each row execute function public.log_change();

commit;
