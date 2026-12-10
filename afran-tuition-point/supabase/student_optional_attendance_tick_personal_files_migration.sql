-- TORUN'S TUITION POINT — OPTIONAL STUDENT FIELDS, TICK ATTENDANCE AND PRIVATE PERSONAL FILES
-- Run once in Supabase SQL Editor on the existing project.
-- This migration preserves existing students, attendance, schedules, targets and salary records.

begin;

-- Only Student Name and Subjects are mandatory in the student profile.
alter table public.students
  alter column phone drop not null,
  alter column institution drop not null,
  alter column level drop not null,
  alter column joined drop not null;

-- Store the time a student was ticked present. Existing rows remain intact.
alter table public.attendance
  add column if not exists marked_at timestamptz;

-- Private file metadata. The actual file bytes live in a private Storage bucket.
create table if not exists public.personal_files(
  id uuid primary key default gen_random_uuid(),
  display_name text not null check(length(trim(display_name))>0),
  original_name text not null,
  storage_path text not null unique,
  content_type text,
  size_bytes bigint not null default 0 check(size_bytes>=0),
  created_at timestamptz not null default now()
);

alter table public.personal_files enable row level security;

drop policy if exists personal_files_admin_all on public.personal_files;
create policy personal_files_admin_all
  on public.personal_files
  for all to authenticated
  using(public.is_admin())
  with check(public.is_admin());

revoke all on public.personal_files from anon;
grant select,insert,update,delete on public.personal_files to authenticated;
grant usage on schema public to authenticated;

drop trigger if exists personal_files_log on public.personal_files;
create trigger personal_files_log
  after insert or update or delete on public.personal_files
  for each row execute function public.log_change();

-- Private bucket with a 50 MB per-file limit.
insert into storage.buckets(id,name,public,file_size_limit)
values('admin-personal-files','admin-personal-files',false,52428800)
on conflict(id) do update
set public=false,file_size_limit=excluded.file_size_limit;

-- Only an authenticated admin may list, upload or delete objects in this bucket.
drop policy if exists admin_personal_files_select on storage.objects;
create policy admin_personal_files_select
  on storage.objects for select to authenticated
  using(bucket_id='admin-personal-files' and public.is_admin());

drop policy if exists admin_personal_files_insert on storage.objects;
create policy admin_personal_files_insert
  on storage.objects for insert to authenticated
  with check(bucket_id='admin-personal-files' and public.is_admin());

drop policy if exists admin_personal_files_delete on storage.objects;
create policy admin_personal_files_delete
  on storage.objects for delete to authenticated
  using(bucket_id='admin-personal-files' and public.is_admin());

commit;
