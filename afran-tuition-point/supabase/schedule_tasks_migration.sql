-- Apply once to the existing project before deploying the updated UI.
-- Existing rows retain their dates, student references, notes, and time fields.
-- Keep the existing schedule policies, indexes, and activity log trigger.
begin;

alter table public.schedules
  add column if not exists task_title text,
  add column if not exists is_done boolean not null default false,
  alter column student_id drop not null,
  alter column start_time drop not null,
  alter column subject drop not null,
  alter column mode drop not null;

-- Support installations with either name for the old class column.
do $$
declare
  field text;
begin
  for field in select column_name from information_schema.columns
    where table_schema='public' and table_name='schedules'
      and column_name in ('class_name','level','end_time')
  loop
    execute format('alter table public.schedules alter column %I drop not null', field);
  end loop;
  if not exists (
    select 1 from pg_constraint where conrelid='public.schedules'::regclass
    and conname='schedules_task_or_legacy'
  ) then
    alter table public.schedules add constraint schedules_task_or_legacy check (
      case when task_title is null then
        student_id is not null and subject is not null and start_time is not null
      else
        task_title ~ '[^[:space:]]'
      end
    );
  end if;
end $$;

notify pgrst, 'reload schema';
commit;
