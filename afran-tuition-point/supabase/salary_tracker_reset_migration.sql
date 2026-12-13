-- TORUN'S TUITION POINT — SALARY TRACKER ONLY RESET
-- Removes all Salary Tracker payment rows and income adjustments.
-- Restores all students to the Salary Tracker list.
-- Preserves student profiles, tuition fees, attendance, schedules, teaching-hour records,
-- Personal Files, Teaching Resources, History, admin accounts and website settings.
-- This migration removes the old whole-website reset RPC. Running the migration does not reset data.

begin;

-- Remove the old hard-reset RPC so it is no longer available.
drop function if exists public.reset_all_website_data(text);

-- Keep the two Salary Tracker visibility flags available on existing databases.
alter table public.students
  add column if not exists salary_tracker_hidden boolean not null default false,
  add column if not exists salary_tracker_permanently_removed boolean not null default false;

create or replace function public.reset_salary_tracker(p_confirmation text)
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

revoke all on function public.reset_salary_tracker(text) from public;
revoke all on function public.reset_salary_tracker(text) from anon;
grant execute on function public.reset_salary_tracker(text) to authenticated;

commit;
