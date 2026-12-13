-- TORUN'S TUITION POINT — CLEAR ALL HISTORY ACTION
-- Safe scope: deletes only activity_logs and audit_events.
-- Student, attendance, schedule, salary, target, personal file and storage data are untouched.

begin;

create or replace function public.clear_all_history()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Access denied';
  end if;

  DELETE FROM public.activity_logs
WHERE id IS NOT NULL;

DELETE FROM public.audit_events
WHERE id IS NOT NULL;
end;
$$;

revoke all on function public.clear_all_history() from public;
grant execute on function public.clear_all_history() to authenticated;

commit;
