-- TORUN'S TUITION POINT — FULL WEBSITE DATA RESET
-- Keeps the admin account, database schema, site branding, public content and static Teaching Resources.
-- Deletes operational records and Personal Files metadata only after recent admin re-authentication.
-- Every DELETE has an explicit WHERE clause to satisfy SQL editor safety checks.

create or replace function public.reset_all_website_data(p_confirmation text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_auth_time bigint;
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

  -- Delete child/operational records first to respect foreign keys.
  delete from public.attendance where true;
  delete from public.student_monthly_targets where true;
  delete from public.schedules where true;
  delete from public.salary_tracker where true;
  delete from public.income_adjustments where true;
  delete from public.personal_files where true;
  delete from public.students where true;

  -- Triggers above may have written new log rows; clear all logs last.
  delete from public.activity_logs where true;
  delete from public.audit_events where true;
end;
$$;

revoke all on function public.reset_all_website_data(text) from public;
revoke all on function public.reset_all_website_data(text) from anon;
grant execute on function public.reset_all_website_data(text) to authenticated;
