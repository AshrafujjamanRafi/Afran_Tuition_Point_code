-- TORUN'S TUITION POINT — SALARY TRACKER
-- Run once in Supabase SQL Editor after the existing schema/UI migrations.
-- Adds a secure Jan-Dec tuition fee status table; existing student data is preserved.

begin;

create table if not exists public.salary_tracker(
 id uuid primary key default gen_random_uuid(),
 student_id uuid not null references public.students(id) on delete restrict,
 year integer not null check(year between 2000 and 2100),
 month integer not null check(month between 1 and 12),
 amount numeric(12,2) not null default 0 check(amount>=0),
 status text not null check(status in ('paid','unpaid')),
 paid_date date,
 notes text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(student_id,year,month),
 check((status='paid' and paid_date is not null) or (status='unpaid' and paid_date is null))
);
create index if not exists salary_tracker_year_month_idx 
 on public.salary_tracker(year,month);
create index if not exists salary_tracker_student_idx
 on public.salary_tracker(student_id);

alter table public.salary_tracker enable row level security;

drop policy if exists salary_tracker_admin_all on public.salary_tracker;
create policy salary_tracker_admin_all
 on public.salary_tracker
 for all to authenticated
 using (public.is_admin())
 with check (public.is_admin());

revoke all on public.salary_tracker from anon;
grant select,insert,update,delete on public.salary_tracker to authenticated;
grant usage on schema public to authenticated;

drop trigger if exists salary_tracker_log on public.salary_tracker;
create trigger salary_tracker_log
 after insert or update or delete on public.salary_tracker
 for each row execute function public.log_change();

commit;
