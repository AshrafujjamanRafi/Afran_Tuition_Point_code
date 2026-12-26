-- TORUN'S TUITION POINT | Fresh Supabase setup
-- Run this whole file once, only in a NEW and EMPTY Supabase project.
-- 1. Keep Email login enabled. Turn off "Allow new users to sign up".
-- 2. Authentication > Users > Add user > Create new user
--    Email afran@admin.invalid | Set your own password | Check Auto Confirm User.
-- 3. Paste the entire file in SQL Editor and run it as postgres. Look for READY.
-- 4. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (publishable key)
--    in the app environment, then redeploy. Sign in at /admin as Afran.
-- No passwords, user IDs or API keys need to go in this file.
-- This installs empty tables, admin permissions and a private storage bucket.
-- It does not restore any previous records or uploaded files.
-- The reset and history functions below are defined here and never called by setup.

begin;

-- Stop early if this is an existing database or the admin is missing.
do $preflight$
begin
  if exists (select 1 from pg_catalog.pg_tables where schemaname = 'public')
     or exists (select 1 from storage.buckets where id = 'admin-personal-files') then
    raise exception 'Setup stopped. Use a new, empty project only. Do not rerun this file on a configured database.';
  end if;
  if (select count(*) from auth.users) <> 1
     or not exists (
       select 1 from auth.users
       where lower(email) = 'afran@admin.invalid' and email_confirmed_at is not null
     ) then
    raise exception 'Setup stopped. Create exactly one Auth user with email afran@admin.invalid and Auto Confirm User enabled, then run this whole file.';
  end if;
end
$preflight$;

-- One administrator, using the email expected by the existing website.
create table public.admin_users (
  id uuid primary key references auth.users(id) on delete cascade,
  singleton boolean not null default true unique check (singleton)
);
insert into public.admin_users (id)
values ((select id from auth.users
         where lower(email) = 'afran@admin.invalid' and email_confirmed_at is not null));

create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.admin_users where id = auth.uid())
$$;

-- Students and attendance. The frontend counts 90 minutes per tick.
create table public.students (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  phone text,
  institution text,
  level text check (level in ('9','10','HSC','HSC 1st Year','HSC 2nd Year',
                               'HSC 1st year','HSC 2nd year','Admission')),
  subjects text[] not null check (cardinality(subjects) > 0),
  guardian text,
  fee numeric(12,2) check (fee >= 0),
  joined date,
  notes text,
  status text not null default 'active' check (status in ('active','inactive')),
  created_at timestamptz not null default now(),
  monthly_target integer,
  archived_at timestamptz,
  salary_tracker_hidden boolean not null default false,
  salary_tracker_permanently_removed boolean not null default false,
  constraint students_monthly_target_range
    check (monthly_target is null or monthly_target between 1 and 31)
);

create table public.attendance (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete restrict,
  day date not null,
  status text not null check (status in ('present','absent','late')),
  created_at timestamptz not null default now(),
  marked_at timestamptz,
  unique (student_id,day)
);

-- To-do tasks need just day and task_title. Legacy fields stay optional.
create table public.schedules (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.students(id) on delete restrict,
  day date not null,
  start_time time,
  subject text,
  class_name text check (class_name in ('9','10','HSC','HSC 1st Year','HSC 2nd Year',
                                         'HSC 1st year','HSC 2nd year','Admission')),
  location text,
  mode text check (mode in ('online','offline')),
  notes text,
  created_at timestamptz not null default now(),
  end_time time,
  task_title text,
  is_done boolean not null default false,
  constraint schedules_task_or_legacy check (
    case when task_title is null then
      student_id is not null and subject is not null and start_time is not null
    else
      task_title ~ '[^[:space:]]'
    end
  )
);

create table public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  entity text not null,
  record_id uuid,
  action text not null,
  previous jsonb,
  current jsonb,
  created_at timestamptz not null default now(),
  trashed_at timestamptz
);
create table public.audit_events (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  record_id uuid,
  created_at timestamptz not null default now()
);

create index on public.attendance(day);
create index on public.schedules(day,start_time);
create index on public.activity_logs(created_at desc);
create index on public.schedules(student_id);

create table public.student_monthly_targets (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete restrict,
  year integer not null check (year between 2000 and 2100),
  month integer not null check (month between 1 and 12),
  target_days integer not null check (target_days between 1 and 31),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  cycle_start_date date,
  cycle_number integer not null default 1,
  constraint student_monthly_targets_cycle_number_positive check (cycle_number >= 1),
  unique (student_id, year, month)
);
create index student_monthly_targets_year_month_idx
  on public.student_monthly_targets(year, month);
create index student_monthly_targets_student_idx
  on public.student_monthly_targets(student_id);

create table public.salary_tracker(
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
create index salary_tracker_year_month_idx 
 on public.salary_tracker(year,month);
create index salary_tracker_student_idx
 on public.salary_tracker(student_id);

create table public.income_adjustments (
  id uuid primary key default gen_random_uuid(),
  year integer not null check (year between 2000 and 2100),
  month integer not null check (month between 1 and 12),
  amount numeric(12,2) not null check (amount <> 0),
  note text not null check (length(trim(note)) > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index income_adjustments_year_month_idx
  on public.income_adjustments(year, month);

create table public.personal_files(
  id uuid primary key default gen_random_uuid(),
  display_name text not null check(length(trim(display_name))>0),
  original_name text not null,
  storage_path text not null unique,
  content_type text,
  size_bytes bigint not null default 0 check(size_bytes>=0),
  created_at timestamptz not null default now()
);

create table public.admin_expenses (
  id uuid primary key default gen_random_uuid(),
  name text not null check (name ~ '[^[:space:]]' and char_length(name) <= 200),
  amount numeric(12,2) not null check (amount > 0 and amount < 10000000000),
  day date not null default (now() at time zone 'Asia/Dhaka')::date,
  created_at timestamptz not null default now()
);
create index admin_expenses_by_day
  on public.admin_expenses(day desc, created_at desc, id);

-- Access is restricted both by SQL privileges and by the admin's user ID.
alter table public.admin_users enable row level security;
create policy admin_self on public.admin_users for select to authenticated
  using (id = (select auth.uid()));

do $policies$
declare
  t text;
begin
  foreach t in array array['students','attendance','schedules','activity_logs','audit_events']
  loop
    execute format('alter table public.%I enable row level security',t);
    execute format('create policy admin_read on public.%I for select to authenticated using ((select public.is_admin()))',t);
  end loop;
  foreach t in array array['students','attendance','schedules']
  loop
    execute format('create policy admin_write on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))',t);
  end loop;
end
$policies$;

alter table public.student_monthly_targets enable row level security;
create policy student_monthly_targets_admin_all
  on public.student_monthly_targets
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

alter table public.salary_tracker enable row level security;
create policy salary_tracker_admin_all
 on public.salary_tracker
 for all to authenticated
 using ((select public.is_admin()))
 with check ((select public.is_admin()));

alter table public.income_adjustments enable row level security;
create policy income_adjustments_admin_all
  on public.income_adjustments
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

alter table public.personal_files enable row level security;
create policy personal_files_admin_all
  on public.personal_files
  for all to authenticated
  using((select public.is_admin()))
  with check((select public.is_admin()));

alter table public.admin_expenses enable row level security;
create policy admin_expenses_read on public.admin_expenses
  for select to authenticated using ((select public.is_admin()));
create policy admin_expenses_add on public.admin_expenses
  for insert to authenticated with check ((select public.is_admin()));
create policy admin_expenses_remove on public.admin_expenses
  for delete to authenticated using ((select public.is_admin()));

revoke all on table public.admin_users, public.students, public.attendance, public.schedules,
  public.activity_logs, public.audit_events, public.student_monthly_targets, public.salary_tracker,
  public.income_adjustments, public.personal_files, public.admin_expenses
  from public, anon, authenticated;

grant usage on schema public to authenticated;
grant select on public.admin_users, public.activity_logs, public.audit_events to authenticated;
grant select, insert, update on public.students to authenticated;
grant select, insert, update, delete on public.attendance, public.schedules,
  public.student_monthly_targets, public.salary_tracker, public.income_adjustments,
  public.personal_files to authenticated;
grant select, insert, delete on public.admin_expenses to authenticated;

-- Personal expenses are independent of tuition income and history.
create function public.log_change() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.activity_logs(entity,record_id,action,previous,current)
  values (
    TG_TABLE_NAME,
    case when TG_OP='DELETE' then old.id else new.id end,
    TG_OP,
    case when TG_OP='INSERT' then null else to_jsonb(old) end,
    case when TG_OP='DELETE' then null else to_jsonb(new) end
  );
  return null;
end;
$$;

create trigger student_log after insert or update or delete on public.students for each row execute function public.log_change();
create trigger attendance_log after insert or update or delete on public.attendance for each row execute function public.log_change();
create trigger schedule_log after insert or update or delete on public.schedules for each row execute function public.log_change();

create trigger student_monthly_targets_log
  after insert or update or delete on public.student_monthly_targets
  for each row execute function public.log_change();

create trigger salary_tracker_log
 after insert or update or delete on public.salary_tracker
 for each row execute function public.log_change();

create trigger income_adjustments_log
  after insert or update or delete on public.income_adjustments
  for each row execute function public.log_change();

create trigger personal_files_log
  after insert or update or delete on public.personal_files
  for each row execute function public.log_change();

-- Commands available from the existing History and Salary Tracker screens.
create function public.manage_history(ids uuid[], operation text) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  r uuid;
begin
  if not public.is_admin() then raise exception 'Access denied'; end if;
  if operation is null or operation not in ('trash','restore','purge') then
    raise exception 'Invalid operation';
  end if;
  foreach r in array ids loop
    if operation='trash' then
      update public.activity_logs set trashed_at=now() where id=r and trashed_at is null;
    elsif operation='restore' then
      update public.activity_logs set trashed_at=null where id=r and trashed_at is not null;
    else
      delete from public.activity_logs where id=r and trashed_at is not null;
    end if;
    if found then
      insert into public.audit_events(action,record_id) values(operation,r);
    end if;
  end loop;
end;
$$;

create function public.clear_all_history()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Access denied';
  end if;

  delete from public.activity_logs where id is not null;
  delete from public.audit_events where id is not null;
end;
$$;

create function public.reset_salary_tracker(p_confirmation text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_auth_time bigint;
  v_payment_records bigint := 0;
  v_income_adjustments bigint := 0;
  v_student_flags_reset bigint := 0;
begin
  if not public.is_admin() then
    raise exception 'Access denied';
  end if;

  if p_confirmation is distinct from 'RESET SALARY' then
    raise exception 'Confirmation phrase is incorrect';
  end if;

  v_auth_time := nullif(auth.jwt() ->> 'auth_time', '')::bigint;
  if v_auth_time is null
     or v_auth_time < floor(extract(epoch from now()))::bigint - 300 then
    raise exception 'Recent admin password verification is required';
  end if;

  -- Clear every paid/unpaid Salary Tracker record.
  delete from public.salary_tracker where true;
  get diagnostics v_payment_records = row_count;

  -- Clear all manual monthly/yearly income corrections.
  delete from public.income_adjustments where true;
  get diagnostics v_income_adjustments = row_count;

  -- Put every student back into the Salary Tracker.
  -- Student profiles and tuition fee values are not changed.
  update public.students
     set salary_tracker_hidden = false,
         salary_tracker_permanently_removed = false
   where salary_tracker_hidden is true
      or salary_tracker_permanently_removed is true;
  get diagnostics v_student_flags_reset = row_count;

  return jsonb_build_object(
    'payment_records_deleted', v_payment_records,
    'income_adjustments_deleted', v_income_adjustments,
    'student_flags_reset', v_student_flags_reset
  );
end;
$$;

revoke all on function public.is_admin(), public.log_change(), public.manage_history(uuid[],text),
  public.clear_all_history(), public.reset_salary_tracker(text) from public, anon, authenticated;
grant execute on function public.is_admin(), public.manage_history(uuid[],text),
  public.clear_all_history(), public.reset_salary_tracker(text) to authenticated;

-- Private bucket for Personal Files, 50 MB per file.
insert into storage.buckets(id,name,public,file_size_limit)
values ('admin-personal-files','admin-personal-files',false,52428800);

create policy admin_personal_files_select
  on storage.objects for select to authenticated
  using(bucket_id='admin-personal-files' and public.is_admin());

create policy admin_personal_files_insert
  on storage.objects for insert to authenticated
  with check(bucket_id='admin-personal-files' and public.is_admin());

create policy admin_personal_files_delete
  on storage.objects for delete to authenticated
  using(bucket_id='admin-personal-files' and public.is_admin());

notify pgrst, 'reload schema';
commit;

-- Expected result: READY | 1 | 11 | 1
select 'READY' as status,
       (select count(*) from public.admin_users) as admin_count,
       (select count(*) from pg_catalog.pg_tables
        where schemaname='public' and rowsecurity) as protected_tables,
       (select count(*) from storage.buckets
        where id='admin-personal-files' and public=false) as private_buckets;
