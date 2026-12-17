-- Step 5a: expenses, a money summary and the cash book. Run once, after 0006. Everything here is admin only.
create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  spent_on date not null default public.today(),
  category text not null check (category in ('Paper and ink', 'Delivery', 'Packaging', 'Marketing', 'Tools', 'Other')),
  amount int not null check (amount > 0),
  note text not null default '' check (char_length(note) <= 200),
  created_at timestamptz not null default now()
);
alter table public.expenses enable row level security;
create policy "admin reads expenses" on public.expenses for select using (public.is_admin());
create policy "admin adds expenses" on public.expenses for insert with check (public.is_admin());
create policy "admin removes expenses" on public.expenses for delete using (public.is_admin());
grant select, insert, delete on public.expenses to authenticated;

-- period: 'day', 'month' or 'all'. Days are Malawi days. Sales are counted by the day the order was made.
create function public.money_summary(period text default 'month') returns jsonb language plpgsql security definer set search_path = '' as
$$
declare t date := public.today(); a date; b date := public.today() + 1;
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  if period not in ('day', 'month', 'all') then raise exception 'Choose day, month or all.'; end if;
  a := case period when 'day' then t when 'month' then date_trunc('month', t)::date else date '2000-01-01' end;
  return jsonb_build_object(
    'from', a,
    'orders', (select coalesce(jsonb_agg(jsonb_build_object('status', q.status, 'n', q.n, 'total', q.total)), '[]') from (
      select o.status, count(*) n, sum(o.total)::int total from public.orders o
      where (o.created_at at time zone 'Africa/Blantyre')::date >= a and (o.created_at at time zone 'Africa/Blantyre')::date < b group by o.status) q),
    'places', (select coalesce(jsonb_agg(jsonb_build_object('place', q.place, 'branch', q.branch, 'n', q.n) order by q.n desc), '[]') from (
      select o.place, coalesce(o.branch, '') branch, count(*) n from public.orders o
      where o.status <> 'Cancelled' and (o.created_at at time zone 'Africa/Blantyre')::date >= a and (o.created_at at time zone 'Africa/Blantyre')::date < b group by 1, 2) q),
    'delivery_fees', (select coalesce(sum(o.delivery_fee), 0) from public.orders o
      where o.status <> 'Cancelled' and (o.created_at at time zone 'Africa/Blantyre')::date >= a and (o.created_at at time zone 'Africa/Blantyre')::date < b),
    'received', (select coalesce(sum(p.amount) filter (where p.amount > 0), 0) from public.payments p
      where (p.created_at at time zone 'Africa/Blantyre')::date >= a and (p.created_at at time zone 'Africa/Blantyre')::date < b),
    'refunded', (select coalesce(-sum(p.amount) filter (where p.amount < 0), 0) from public.payments p
      where (p.created_at at time zone 'Africa/Blantyre')::date >= a and (p.created_at at time zone 'Africa/Blantyre')::date < b),
    'spent', (select coalesce(jsonb_agg(jsonb_build_object('category', q.category, 'total', q.total) order by q.total desc), '[]') from (
      select e.category, sum(e.amount)::int total from public.expenses e where e.spent_on >= a and e.spent_on < b group by 1) q));
end $$;
