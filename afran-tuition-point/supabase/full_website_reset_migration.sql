-- TORUN'S TUITION POINT — FULL WEBSITE RESET (PRESERVE PERSONAL FILES)
-- Clears ALL student, attendance, schedule, salary and history data.
-- Keeps the admin account, site design, static Teaching Resources, Personal Files metadata and uploaded files.
-- Returns exact deletion counts so the UI can confirm the Salary Tracker was cleared.

begin;

drop function if exists public.reset_all_website_data(text);

create function public.reset_all_website_data(p_confirmation text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_auth_time bigint;
  v_attendance bigint := 0;
  v_targets bigint := 0;
  v_schedules bigint := 0;
  v_salary_records bigint := 0;
  v_income_adjustments bigint := 0;
  v_students bigint := 0;
  v_activity_logs bigint := 0;
  v_audit_events bigint := 0;
  v_personal_files_preserved bigint := 0;
begin
  if not public.is_admin() then
    raise exception 'Access denied';
  end if;

  if p_confirmation is distinct from 'RESET ALL' then
    raise exception 'Confirmation phrase is incorrect';
  end if;

  v_auth_time := nullif(auth.jwt() ->> 'auth_time', '')::bigint;
  if v_auth_time is null
     or v_auth_time < floor(extract(epoch from now()))::bigint - 300 then
    raise exception 'Recent admin password verification is required';
  end if;

  -- Clear all operational data in foreign-key-safe order.
  delete from public.attendance where true;
  get diagnostics v_attendance = row_count;

  delete from public.student_monthly_targets where true;
  get diagnostics v_targets = row_count;

  delete from public.schedules where true;
  get diagnostics v_schedules = row_count;

  -- Explicitly clear every Salary Tracker payment and every manual income correction.
  delete from public.salary_tracker where true;
  get diagnostics v_salary_records = row_count;

  delete from public.income_adjustments where true;
  get diagnostics v_income_adjustments = row_count;

  -- Removing all student profiles also clears hidden/permanently-removed Salary Tracker flags.
  delete from public.students where true;
  get diagnostics v_students = row_count;

  -- Personal Files and their private Storage objects are intentionally retained.
  select count(*) into v_personal_files_preserved
    from public.personal_files;

  -- Triggers may have written fresh history rows; clear history last.
  delete from public.activity_logs where true;
  get diagnostics v_activity_logs = row_count;

  delete from public.audit_events where true;
  get diagnostics v_audit_events = row_count;

  return jsonb_build_object(
    'students_deleted', v_students,
    'attendance_deleted', v_attendance,
    'monthly_targets_deleted', v_targets,
    'schedules_deleted', v_schedules,
    'salary_records_deleted', v_salary_records,
    'income_adjustments_deleted', v_income_adjustments,
    'activity_logs_deleted', v_activity_logs,
    'audit_events_deleted', v_audit_events,
    'personal_files_preserved', v_personal_files_preserved
  );
end;
$$;

revoke all on function public.reset_all_website_data(text) from public;
revoke all on function public.reset_all_website_data(text) from anon;
grant execute on function public.reset_all_website_data(text) to authenticated;

commit;
