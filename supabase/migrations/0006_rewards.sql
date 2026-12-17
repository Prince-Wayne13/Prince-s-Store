-- Step 4: spins, streaks, rewards and monthly winners, kept on the server. Run once, after 0005.
-- The phone only asks. The server draws the stickers, counts the spins, checks the rewards and ranks the winners.

-- Today in Malawi, so a changed phone clock changes nothing.
create function public.today() returns date language sql stable set search_path = '' as
$$ select (now() at time zone 'Africa/Blantyre')::date $$;

create table public.play (
  user_id uuid primary key references auth.users on delete cascade,
  spin_day date, spun5 int not null default 0, spun10 int not null default 0,
  rest5 date, rest10 date,
  rounds int not null default 0, rounds_last date,
  bonus int not null default 0, pity int not null default 0,
  streak int not null default 0, streak_best int not null default 0, streak_last date
);
-- Every pack that was drawn. Saved before the cards flip, so an interrupted spin is not lost.
create table public.draws (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  size int not null check (size in (5, 10)),
  ids jsonb not null, pity_hit boolean not null default false,
  kept boolean not null default false, ordered boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.draws (user_id, created_at desc);
create table public.rewards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  text text not null, used boolean not null default false, created_at timestamptz not null default now()
);
create table public.claims (
  user_id uuid not null references auth.users on delete cascade, step int not null, started timestamptz not null,
  primary key (user_id, step, started)
);
create table public.winners (
  id uuid primary key default gen_random_uuid(),
  month date not null, user_id uuid references auth.users on delete set null,
  name text not null, total int not null, prize text not null,
  show boolean not null default false,
  claim_by timestamptz not null default now() + interval '30 days',
  created_at timestamptz not null default now(),
  unique (month, user_id)
);
alter table public.profiles add column named_ok boolean not null default false;

alter table public.play enable row level security;
alter table public.draws enable row level security;
alter table public.rewards enable row level security;
alter table public.claims enable row level security;
alter table public.winners enable row level security;
-- Customers never read these tables directly; they use the functions below. The admin can look and fix.
create policy "admin reads play" on public.play for select using (public.is_admin());
create policy "admin reads draws" on public.draws for select using (public.is_admin());
create policy "admin reads rewards" on public.rewards for select using (public.is_admin());
create policy "admin reads claims" on public.claims for select using (public.is_admin());
create policy "admin reads winners" on public.winners for select using (public.is_admin());
create policy "admin removes winners" on public.winners for delete using (public.is_admin());
grant select on public.play, public.draws, public.rewards, public.claims, public.winners to authenticated;
grant delete on public.winners to authenticated;

-- The row that holds a person's spin counts. A new day starts the day's count again, a finished pause starts fresh.
create function public.play_row(uid uuid) returns public.play language plpgsql security definer set search_path = '' as
$$
declare p public.play; t date := public.today();
begin
  insert into public.play (user_id) values (uid) on conflict do nothing;
  select * into p from public.play where user_id = uid for update;
  if p.spin_day is distinct from t then p.spun5 := 0; p.spun10 := 0; p.spin_day := t; end if;
  if p.rounds >= 3 and t >= p.rounds_last + 8 then p.rounds := 0; p.rounds_last := null; end if;
  return p;
end $$;

-- Paid orders within 30 days of each other, newest first. n is the length of the chain, started is its first order.
create function public.order_chain(uid uuid, out n int, out started timestamptz) language plpgsql stable security definer set search_path = '' as
$$
declare prev timestamptz; t timestamptz; is_first boolean := true;
begin
  n := 0; started := null;
  for t in select coalesce(o.paid_at, o.created_at) from public.orders o where o.user_id = uid and o.status in ('Paid', 'Delivered') order by 1 desc loop
    if is_first then
      if now() - t > interval '30 days' then return; end if;
      is_first := false;
    elsif prev - t > interval '30 days' then exit;
    end if;
    n := n + 1; started := t; prev := t;
  end loop;
end $$;

-- The two customers who paid the most in a month, above MK 5,000. A tie goes to whoever got there first.
create function public.month_ranking(m date) returns table (user_id uuid, name text, total int, reached timestamptz)
language sql stable security definer set search_path = '' as
$$
  select o.user_id, coalesce((select p.name from public.profiles p where p.id = o.user_id), min(o.name)),
         sum(o.total)::int, max(coalesce(o.paid_at, o.created_at))
  from public.orders o
  where o.user_id is not null and o.status in ('Paid', 'Delivered')
    and (coalesce(o.paid_at, o.created_at) at time zone 'Africa/Blantyre')::date >= m
    and (coalesce(o.paid_at, o.created_at) at time zone 'Africa/Blantyre')::date < (m + interval '1 month')::date
  group by o.user_id having sum(o.total) > 5000
  order by 3 desc, 4 asc limit 2
$$;

revoke execute on function public.play_row(uuid), public.order_chain(uuid), public.month_ranking(date) from public, anon, authenticated;

-- Everything the screens need about the signed-in person, in one go.
create function public.my_play() returns jsonb language plpgsql security definer set search_path = '' as
$$
declare
  me uuid := auth.uid(); p public.play; t date := public.today(); m date := date_trunc('month', public.today())::date;
  paused date; c record; month_total int;
begin
  if me is null then return null; end if;
  p := public.play_row(me);
  paused := case when p.rounds >= 3 and t > p.rounds_last then p.rounds_last + 8 end;
  select * into c from public.order_chain(me);
  select coalesce(sum(o.total), 0) into month_total from public.orders o
    where o.user_id = me and o.status in ('Paid', 'Delivered')
      and (coalesce(o.paid_at, o.created_at) at time zone 'Africa/Blantyre')::date >= m
      and (coalesce(o.paid_at, o.created_at) at time zone 'Africa/Blantyre')::date < (m + interval '1 month')::date;
  return jsonb_build_object(
    'today', t, 'bonus', p.bonus, 'pity', p.pity,
    'paused', paused,
    'left5', case when paused is not null then 0 else (case when coalesce(p.rest5, t) > t then 0 else greatest(0, 2 - p.spun5) end) + p.bonus end,
    'left10', case when paused is not null then 0 else (case when coalesce(p.rest10, t) > t then 0 else greatest(0, 2 - p.spun10) end) + p.bonus end,
    'rest5', p.rest5, 'rest10', p.rest10,
    'streak', jsonb_build_object(
      'n', case when p.streak_last is not null and t - p.streak_last <= 1 then p.streak else 0 end,
      'best', greatest(p.streak_best, p.streak), 'today', p.streak_last = t, 'last', p.streak_last),
    'orders', jsonb_build_object('n', coalesce(c.n, 0), 'start', case when c.started is null then 0 else floor(extract(epoch from c.started) * 1000) end),
    'claimed', (select coalesce(jsonb_agg(k.step || ':' || floor(extract(epoch from k.started) * 1000)::bigint), '[]') from public.claims k where k.user_id = me),
    'rewards', (select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'text', r.text, 'used', false) order by r.created_at), '[]')
                from public.rewards r where r.user_id = me and not r.used),
    'month', jsonb_build_object('total', month_total, 'ranked', exists (select 1 from public.month_ranking(m) r where r.user_id = me)),
    'named_ok', (select named_ok from public.profiles where id = me));
end $$;

-- The draw. Chances, limits per pack, the guaranteed Legendary and the daily rules are all decided here.
create function public.spin_pack(size int, mode text default 'random', fav jsonb default '[]')
returns jsonb language plpgsql security definer set search_path = '' as
$$
declare
  me uuid := auth.uid(); p public.play; t date := public.today(); used int; rest date;
  chance numeric[] := array[0.65, 0.23, 0.10, 0.02]; names text[] := array['common', 'rare', 'epic', 'legendary'];
  caps int[] := array[99, 2, 2, 1]; weights numeric[] := array[0.5, 0.3, 0.2];
  pityhit boolean; slot int; out_ids text[] := '{}'; out_tiers text[] := '{}';
  i int; k int; r numeric; want text; cnt int; pool text[]; sub text[]; favs text[] := '{}'; pick_anime text; total_w numeric; pick text; got text; draw_id uuid;
begin
  if me is null then raise exception 'Log in to spin a pack.'; end if;
  if size not in (5, 10) then raise exception 'Choose a pack of 5 or 10.'; end if;
  p := public.play_row(me);

  if p.rounds >= 3 and t > p.rounds_last then
    raise exception 'Spinning is paused until %. Place an order to start again.', to_char(p.rounds_last + 8, 'DD Mon');
  end if;
  used := case size when 5 then p.spun5 else p.spun10 end;
  rest := case size when 5 then p.rest5 else p.rest10 end;
  if coalesce(rest, t) <= t and used < 2 then
    used := used + 1;
    if size = 5 then p.spun5 := used; if used >= 2 then p.rest5 := t + 3; end if;
    else p.spun10 := used; if used >= 2 then p.rest10 := t + 3; end if; end if;
  elsif p.bonus > 0 then
    p.bonus := p.bonus - 1;
  else
    raise exception 'No spins left for a pack of %.', size;
  end if;
  if p.rounds_last is distinct from t then p.rounds := p.rounds + 1; p.rounds_last := t; end if;
  if p.streak_last is distinct from t then
    p.streak := case when p.streak_last is not null and t - p.streak_last <= 1 then p.streak else 0 end + 1;
    p.streak_best := greatest(p.streak_best, p.streak); p.streak_last := t;
  end if;

  -- Favourites only steer which anime come up; the price and the worth of a pack never change.
  if mode = 'favourites' and jsonb_typeof(fav) = 'array' then
    select coalesce(array_agg(left(v, 60)), '{}') into favs from (select v from jsonb_array_elements_text(fav) v limit 3) q;
  end if;
  pityhit := p.pity >= 20;
  slot := case when pityhit then floor(random() * size)::int else -1 end;

  for i in 0 .. size - 1 loop
    if i = slot then want := 'legendary';
    else
      r := random(); want := 'common';
      for k in 1 .. 4 loop
        if r < chance[k] then want := names[k]; exit; end if;
        r := r - chance[k];
      end loop;
      select count(*) into cnt from unnest(out_tiers) x where x = want;
      if want = 'legendary' and slot > i then cnt := cnt + 1; end if;
      if cnt >= caps[array_position(names, want)] then want := 'common'; end if;
    end if;
    if want = 'legendary' then out_ids := out_ids || ('custom-' || i); out_tiers := out_tiers || 'legendary'::text; continue; end if;

    select array_agg(s.id) into pool from public.stickers s
      where s.tier = want and not s.off and not (s.source = 'ordered' and s.stock <= 0) and s.id <> all (out_ids);
    if coalesce(array_length(favs, 1), 0) > 0 and pool is not null then
      total_w := 0; for k in 1 .. array_length(favs, 1) loop total_w := total_w + weights[k]; end loop;
      r := random() * total_w; pick_anime := favs[1];
      for k in 1 .. array_length(favs, 1) loop r := r - weights[k]; if r <= 0 then pick_anime := favs[k]; exit; end if; end loop;
      select array_agg(s.id) into sub from public.stickers s where s.id = any (pool) and (s.anime = pick_anime or s.topic = pick_anime);
      if sub is not null then pool := sub; end if;
    end if;
    if pool is null then
      select array_agg(s.id) into pool from public.stickers s
        where not s.off and not (s.source = 'ordered' and s.stock <= 0) and s.id <> all (out_ids);
    end if;
    if pool is null then raise exception 'No stickers are available to spin right now.'; end if;
    pick := pool[1 + floor(random() * array_length(pool, 1))::int];
    select s.tier into got from public.stickers s where s.id = pick;
    out_ids := out_ids || pick; out_tiers := out_tiers || got;
  end loop;

  -- A second spin replaces the first one that was not kept.
  delete from public.draws where user_id = me and not kept;
  insert into public.draws (user_id, size, ids, pity_hit) values (me, size, to_jsonb(out_ids), pityhit) returning id into draw_id;
  update public.play set spin_day = p.spin_day, spun5 = p.spun5, spun10 = p.spun10, rest5 = p.rest5, rest10 = p.rest10,
    rounds = p.rounds, rounds_last = p.rounds_last, bonus = p.bonus,
    streak = p.streak, streak_best = p.streak_best, streak_last = p.streak_last where user_id = me;
  return jsonb_build_object('draw', draw_id, 'ids', to_jsonb(out_ids), 'size', size, 'pityHit', pityhit);
end $$;

-- A spin that was cut off (page closed, phone died) can be opened again for 24 hours.
create function public.held_draw() returns jsonb language sql stable security definer set search_path = '' as
$$
  select jsonb_build_object('draw', d.id, 'ids', d.ids, 'size', d.size, 'pityHit', d.pity_hit) from public.draws d
  where d.user_id = auth.uid() and not d.kept and d.created_at > now() - interval '24 hours'
  order by d.created_at desc limit 1
$$;

-- Keeping a pack puts it in the cart, and moves the guaranteed-Legendary counter.
create function public.keep_pack(draw uuid) returns int language plpgsql security definer set search_path = '' as
$$
declare me uuid := auth.uid(); d public.draws; n int;
begin
  if me is null then raise exception 'Log in to keep a pack.'; end if;
  select * into d from public.draws where id = draw and user_id = me for update;
  if not found then raise exception 'That pack is gone. Spin again.'; end if;
  perform public.play_row(me);
  if not d.kept then
    if d.created_at < now() - interval '24 hours' then raise exception 'That pack expired. Spin again.'; end if;
    update public.draws set kept = true where id = d.id;
    update public.play set pity = case when exists (select 1 from jsonb_array_elements_text(d.ids) v where v like 'custom-%') then 0 else pity + 1 end where user_id = me;
  end if;
  select pity into n from public.play where user_id = me;
  return n;
end $$;

-- Order-streak rewards: 2 paid orders in a row gives a spin, 3 a free sticker, 5 a free custom sticker. Each can be claimed once per streak.
create function public.claim_reward(which int) returns void language plpgsql security definer set search_path = '' as
$$
declare me uuid := auth.uid(); c record; rows int;
begin
  if me is null then raise exception 'Log in to claim rewards.'; end if;
  if which not in (2, 3, 5) then raise exception 'There is no such reward.'; end if;
  select * into c from public.order_chain(me);
  if c.started is null or c.n < which then raise exception 'You have not reached that reward yet.'; end if;
  insert into public.claims (user_id, step, started) values (me, which, c.started) on conflict do nothing;
  get diagnostics rows = row_count;
  if rows = 0 then return; end if;
  if which = 2 then
    perform public.play_row(me);
    update public.play set bonus = bonus + 1 where user_id = me;
  else
    insert into public.rewards (user_id, text) values (me, case which when 3 then 'Free random sticker' else 'Free custom sticker' end);
  end if;
end $$;

-- Placing an order. Packs and rewards are taken from the server's own records, never from what the phone says.
create function public.order_now(request uuid, buyer_name text, buyer_phone text, place text, branch text, items jsonb)
returns jsonb language plpgsql security definer set search_path = '' as
$$
declare
  me uuid := auth.uid(); x jsonb; d public.draws; rw public.rewards; res jsonb;
  packs jsonb := '[]'; texts jsonb := '[]'; draw_ids uuid[] := '{}'; reward_ids uuid[] := '{}'; names jsonb;
begin
  if exists (select 1 from public.orders where request_key = request) then
    return public.order_with_stock(request, buyer_name, buyer_phone, place, branch, items);
  end if;
  if jsonb_array_length(coalesce(items->'packs', '[]')) > 20 or jsonb_array_length(coalesce(items->'rewards', '[]')) > 5 then
    raise exception 'That order is too big.';
  end if;
  if me is null and (jsonb_array_length(coalesce(items->'packs', '[]')) > 0 or jsonb_array_length(coalesce(items->'rewards', '[]')) > 0) then
    raise exception 'Log in to order packs and use rewards.';
  end if;
  for x in select * from jsonb_array_elements(coalesce(items->'packs', '[]')) loop
    select * into d from public.draws where id = nullif(x->>'draw', '')::uuid and user_id = me for update;
    if not found or not d.kept or d.ordered or d.id = any (draw_ids) then
      raise exception 'A pack in your cart cannot be used. Remove it and spin again.';
    end if;
    draw_ids := draw_ids || d.id;
    select jsonb_agg(case when v like 'custom-%' then 'Custom sticker (Legendary)' else coalesce((select s.name from public.stickers s where s.id = v), 'Sticker') end order by o)
      into names from jsonb_array_elements_text(d.ids) with ordinality as t(v, o);
    packs := packs || jsonb_build_object('size', d.size, 'ids', d.ids, 'names', names);
  end loop;
  for x in select * from jsonb_array_elements(coalesce(items->'rewards', '[]')) loop
    select * into rw from public.rewards where id = nullif(x #>> '{}', '')::uuid and user_id = me and not used for update;
    if not found or rw.id = any (reward_ids) then raise exception 'A reward in your cart was already used.'; end if;
    reward_ids := reward_ids || rw.id; texts := texts || to_jsonb(rw.text);
  end loop;
  res := public.order_with_stock(request, buyer_name, buyer_phone, place, branch, jsonb_set(jsonb_set(items, '{packs}', packs), '{rewards}', texts));
  update public.draws set ordered = true where id = any (draw_ids);
  update public.rewards set used = true where id = any (reward_ids);
  -- Any order starts the three-spin-days count again.
  if me is not null then update public.play set rounds = 0, rounds_last = null where user_id = me; end if;
  return res;
end $$;
-- The old entry point would let a phone invent its own pack, so only order_now may call it.
revoke execute on function public.order_with_stock(uuid, text, text, text, text, jsonb) from public, anon, authenticated;

-- "If I win, my first name may appear on the Winners page."
create function public.set_consent(v boolean) returns void language sql security definer set search_path = '' as
$$ update public.profiles set named_ok = v where id = auth.uid() $$;

-- ---------- admin ----------
-- back = 0 is this month, 1 is last month. The month comes from the server's clock.
create function public.admin_ranking(back int default 0) returns jsonb language plpgsql security definer set search_path = '' as
$$
declare first_day date := date_trunc('month', public.today() - back * interval '1 month')::date;
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('user', r.user_id, 'name', r.name, 'ends', right(pr.phone, 3), 'total', r.total, 'named_ok', pr.named_ok,
      'picked', exists (select 1 from public.winners w where w.month = first_day and w.user_id = r.user_id)) order by r.total desc, r.reached), '[]')
    from public.month_ranking(first_day) r join public.profiles pr on pr.id = r.user_id);
end $$;

create function public.pick_winner(back int, who uuid, prize text) returns void language plpgsql security definer set search_path = '' as
$$
declare first_day date := date_trunc('month', public.today() - back * interval '1 month')::date; r record; pr public.profiles;
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  if prize not in ('Stock stickers', 'One custom sticker') then raise exception 'Choose a prize.'; end if;
  select * into r from public.month_ranking(first_day) x where x.user_id = who;
  if not found then raise exception 'That customer is not in the top two for the month.'; end if;
  select * into pr from public.profiles where id = who;
  insert into public.winners (month, user_id, name, total, prize, show)
  values (first_day, who, split_part(trim(r.name), ' ', 1), r.total, prize, pr.named_ok) on conflict do nothing;
end $$;

-- The Winners page: first names only, and only people who agreed.
create function public.public_winners() returns jsonb language sql stable security definer set search_path = '' as
$$
  select coalesce(jsonb_agg(jsonb_build_object('id', w.id, 'month', to_char(w.month, 'FMMonth YYYY'), 'name', w.name, 'prize', w.prize) order by w.month desc, w.created_at), '[]')
  from public.winners w where w.show
$$;

-- Lifts every rest and pause for one person, or for everybody.
create function public.admin_lift_pauses() returns void language plpgsql security definer set search_path = '' as
$$
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  update public.play set rounds = 0, rounds_last = null, rest5 = null, rest10 = null where true;
end $$;
