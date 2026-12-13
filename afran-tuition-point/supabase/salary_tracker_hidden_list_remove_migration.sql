-- TORUN'S TUITION POINT — REMOVE A STUDENT FROM THE SALARY TRACKER HIDDEN LIST
-- This adds one flag used only by the Salary Tracker UI.
-- It does NOT delete the student or any attendance, schedule, salary or income records.

begin;

alter table public.students
  add column if not exists salary_tracker_permanently_removed boolean not null default false;

comment on column public.students.salary_tracker_permanently_removed is
  'Hidden-list removal flag for Salary Tracker only. Student profile and all linked historical records are retained.';

commit;
