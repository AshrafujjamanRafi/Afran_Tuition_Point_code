-- Run in the existing project's Supabase SQL Editor before deploying Admin Expenses.
-- Uses the existing public.is_admin() function. No other tables are changed.
begin;

create table if not exists public.admin_expenses (
  id uuid primary key default gen_random_uuid(),
  name text not null check (name ~ '[^[:space:]]' and char_length(name) <= 200),
  amount numeric(12,2) not null check (amount > 0 and amount < 10000000000),
  day date not null default (now() at time zone 'Asia/Dhaka')::date,
  created_at timestamptz not null default now()
);

create index if not exists admin_expenses_by_day
  on public.admin_expenses(day desc, created_at desc, id);

alter table public.admin_expenses enable row level security;
revoke all on table public.admin_expenses from public, anon, authenticated;
grant select, insert, delete on table public.admin_expenses to authenticated;

drop policy if exists admin_expenses_read on public.admin_expenses;
create policy admin_expenses_read on public.admin_expenses
  for select to authenticated using ((select public.is_admin()));
drop policy if exists admin_expenses_add on public.admin_expenses;
create policy admin_expenses_add on public.admin_expenses
  for insert to authenticated with check ((select public.is_admin()));
drop policy if exists admin_expenses_remove on public.admin_expenses;
create policy admin_expenses_remove on public.admin_expenses
  for delete to authenticated using ((select public.is_admin()));

-- Personal expenses are independent of salary, student history and the salary reset.
notify pgrst, 'reload schema';
commit;
