-- TORUN'S TUITION POINT — UI / CLASS FIELD UPDATE
-- Run this ONCE in the existing Supabase project.
-- Safe for either the original schema or the earlier schedule-only migration.
-- Existing student and schedule records are preserved.
-- The old schedule end_time column is intentionally removed per the requested UI.

begin;

-- 1) Expand the allowed Class values for existing student records.
-- The database column remains named "level" internally to avoid breaking
-- existing student records and app references; the website displays "Class".
alter table public.students
  drop constraint if exists students_level_check;

alter table public.students
  add constraint students_level_check
  check (level in (
    '9',
    '10',
    'HSC',
    'HSC 1st Year',
    'HSC 2nd Year',
    'HSC 1st year',
    'HSC 2nd year',
    'Admission'
  ));

-- 2) Rename the old schedule "level" column to "class_name" if needed.
-- If the earlier schedule migration was already run, this step safely skips.
do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'schedules'
      and column_name = 'level'
  ) and not exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'schedules'
      and column_name = 'class_name'
  ) then
    alter table public.schedules rename column level to class_name;
  end if;
end
$$;

-- 3) Remove End Time from the schedule database.
alter table public.schedules
  drop column if exists end_time;

-- 4) Allow the five requested Class choices.
-- Keep older labels accepted for existing records; new UI entries offer only
-- the five exact choices requested.
alter table public.schedules
  drop constraint if exists schedules_level_check;

alter table public.schedules
  drop constraint if exists schedules_class_name_check;

alter table public.schedules
  add constraint schedules_class_name_check
  check (class_name in (
    '9',
    '10',
    'HSC',
    'HSC 1st Year',
    'HSC 2nd Year',
    'HSC 1st year',
    'HSC 2nd year',
    'Admission'
  )) not valid;

commit;
