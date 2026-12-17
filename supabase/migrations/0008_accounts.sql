-- Step 5b: monthly costs, sales breakdown, visitors, profit and loss, balance sheet, profit split. Run once, after 0007.
create table public.monthly_costs (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('Paper and ink','Delivery','Packaging','Marketing','Tools','Other')),
  amount int not null check (amount > 0), note text not null default '' check (char_length(note) <= 200),
  day int not null check (day between 1 and 31), next_on date not null);
create table public.partners (id uuid primary key default gen_random_uuid(), name text not null check (char_length(name) between 1 and 60),
  share int not null check (share between 1 and 100));
create table public.closes (month date primary key, profit int not null);
create table public.payouts (id uuid primary key default gen_random_uuid(), month date not null references public.closes,
  name text not null, share int not null, amount int not null, paid_on date);
create table public.visits (who uuid, step text check (step in ('visit','view','cart','order')), day date default public.today(), primary key (who, step, day));
do $$ declare t text; begin
  foreach t in array array['monthly_costs','partners','closes','payouts','visits'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "admin only" on public.%I for all using (public.is_admin()) with check (public.is_admin())', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;
grant update on public.expenses to authenticated;

create function public.track(who uuid, step text) returns void language sql security definer set search_path = '' as
$$ insert into public.visits (who, step) values (who, step) on conflict do nothing $$;
grant execute on function public.track(uuid, text) to anon, authenticated;

-- Adds any monthly cost that has fallen due. A short month uses its last day.
create function public.post_monthly() returns void language plpgsql security definer set search_path = '' as
$$
declare c public.monthly_costs; m date;
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  for c in select * from public.monthly_costs for update loop
    while c.next_on <= public.today() loop
      insert into public.expenses (spent_on, category, amount, note) values (c.next_on, c.category, c.amount, c.note);
      m := (date_trunc('month', c.next_on) + interval '1 month')::date;
      c.next_on := least(m + c.day - 1, (m + interval '1 month - 1 day')::date);
    end loop;
    update public.monthly_costs set next_on = c.next_on where id = c.id;
  end loop;
end $$;

-- Profit for a span of Malawi days: money received (refunds taken off) less spending.
create function public.profit_between(a date, b date) returns int language sql stable set search_path = '' as
$$ select (coalesce((select sum(amount) from public.payments where (created_at at time zone 'Africa/Blantyre')::date >= a and (created_at at time zone 'Africa/Blantyre')::date < b), 0)
         - coalesce((select sum(amount) from public.expenses where spent_on >= a and spent_on < b), 0))::int $$;

create function public.close_month(month date) returns void language plpgsql security definer set search_path = '' as
$$
declare a date := date_trunc('month', month)::date; p int;
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  if a >= date_trunc('month', public.today())::date then raise exception 'You can close a month once it has ended.'; end if;
  if exists (select 1 from public.closes c where c.month = a) then raise exception 'That month is already closed.'; end if;
  if (select coalesce(sum(share), 0) from public.partners) > 100 then raise exception 'Shares add up to more than 100.'; end if;
  if not exists (select 1 from public.partners) then raise exception 'Add who shares the profit first.'; end if;
  p := public.profit_between(a, (a + interval '1 month')::date);
  insert into public.closes values (a, p);
  insert into public.payouts (month, name, share, amount) select a, name, share, greatest(p, 0) * share / 100 from public.partners;
end $$;

create function public.money_report(period text default 'month') returns jsonb language plpgsql security definer set search_path = '' as
$$
declare t date := public.today(); a date; b date := public.today() + 1; r jsonb;
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  a := case period when 'day' then t when 'month' then date_trunc('month', t)::date else date '2000-01-01' end;
  with paid as (select * from public.orders o where o.status in ('Paid','Delivered') and (o.paid_at at time zone 'Africa/Blantyre')::date >= a),
  lines as (select l from paid, jsonb_array_elements_text(paid.lines) l),
  items as (
    select m[2] name, m[3] size, m[1]::int qty from lines, regexp_match(l, '^(\d+) x (.*), ([^,]+)$') m where m is not null
    union all select n, 'Pack', 1 from lines, regexp_match(l, '^Pack of \d+: (.*)$') m, unnest(string_to_array(m[1], ', ')) n where m is not null),
  named as (select i.*, coalesce((select s.topic from public.stickers s where s.name = i.name limit 1), 'Other') topic from items i)
  select jsonb_build_object(
    'stickers', (select coalesce(jsonb_agg(q order by q.n desc), '[]') from (select name k, sum(qty) n from named group by 1) q),
    'topics', (select coalesce(jsonb_agg(q order by q.n desc), '[]') from (select topic k, sum(qty) n from named group by 1) q),
    'sizes', (select coalesce(jsonb_agg(q order by q.n desc), '[]') from (select size k, sum(qty) n from named group by 1) q),
    'unsold', (select coalesce(jsonb_agg(s.name), '[]') from public.stickers s where not s.off and not exists (select 1 from named n where n.name = s.name)),
    'fees', (select coalesce(sum(delivery_fee), 0) from paid),
    'funnel', (select jsonb_build_object(
      'Visitors', count(distinct who) filter (where step = 'visit'), 'Looked at the shop', count(distinct who) filter (where step = 'view'),
      'Added to cart', count(distinct who) filter (where step = 'cart'), 'Ordered', count(distinct who) filter (where step = 'order')) from public.visits where day >= a),
    'returning', (select count(*) from (select who from public.visits where step = 'visit' group by who having count(*) > 1 and max(day) >= a) x),
    'paid_orders', (select count(*) from paid),
    'balance', jsonb_build_object(
      'cash', public.profit_between(date '2000-01-01', b) - coalesce((select sum(amount) from public.payouts where paid_on is not null), 0),
      'undelivered', coalesce((select sum(p.amount) from public.payments p join public.orders o on o.id = p.order_id where o.status <> 'Delivered'), 0),
      'partners', coalesce((select sum(amount) from public.payouts where paid_on is null), 0))) into r;
  return r;
end $$;
