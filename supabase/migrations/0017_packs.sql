-- Round prices, one price per pack size, and rarer good packs. Run once, after 0016.

delete from public.sizes where true;
insert into public.sizes values
  ('3.5 x 5.5',800,null),('4 x 4',800,null),('4 x 6',1000,1500),('5 x 7',1500,2500),
  ('Phone back',2500,3500),('A5',4500,7000),('A4',6500,10000);

create or replace function public.place_order(request uuid, buyer_name text, buyer_phone text, place text, branch text, items jsonb)
returns jsonb language plpgsql security definer set search_path = '' as
$$
declare
  o public.orders; me uuid := auth.uid(); n text := trim(coalesce(buyer_name, '')); ph text := public.norm_phone(buyer_phone);
  spot text; cts boolean; x jsonb; z public.sizes; lines jsonb := '[]'; total int := 0; q int; names text; job jsonb; t text;
begin
  select * into o from public.orders where request_key = request;
  if found then
    if o.user_id is distinct from me then raise exception 'This order belongs to another account.'; end if;
    return public.order_json(o);
  end if;
  if char_length(n) not between 2 and 60 then raise exception 'Enter your name.'; end if;
  if ph is null then raise exception 'Enter a Malawi WhatsApp number.'; end if;
  spot := case place when 'mubas' then 'Hand over at MUBAS' when 'kuhes' then 'Hand over at KUHES'
                     when 'cts-bt' then 'CTS, in Blantyre' when 'cts-other' then 'CTS, another town' end;
  if spot is null then raise exception 'Choose a delivery place.'; end if;
  cts := place like 'cts%';
  if cts and char_length(trim(coalesce(branch, ''))) not between 2 and 60 then raise exception 'Enter the nearest CTS branch.'; end if;
  perform pg_advisory_xact_lock(hashtext(ph));
  if (select count(*) from public.orders where phone = ph and created_at > now() - interval '1 day') >= 5 then
    raise exception 'That number has 5 orders today already. Message us on WhatsApp.';
  end if;
  if jsonb_array_length(coalesce(items->'singles', '[]')) > 50 or jsonb_array_length(coalesce(items->'packs', '[]')) > 20
     or jsonb_array_length(coalesce(items->'rewards', '[]')) > 5 then raise exception 'That order is too big.'; end if;

  for x in select * from jsonb_array_elements(coalesce(items->'singles', '[]')) loop
    select * into z from public.sizes where label = x->>'size';
    q := (x->>'qty')::int;
    if z.label is null or q is null or q not between 1 and 100 then raise exception 'Check the sizes and amounts in your cart.'; end if;
    total := total + q * z.price;
    lines := lines || to_jsonb(q || ' x ' || left(coalesce(x->>'name', 'Sticker'), 80) || ', ' || z.label);
  end loop;
  for x in select * from jsonb_array_elements(coalesce(items->'packs', '[]')) loop
    q := (x->>'size')::int;
    if q is null or q not in (5, 10) or jsonb_array_length(x->'names') <> q then raise exception 'A pack in your cart is broken. Remove it and spin again.'; end if;
    select string_agg(left(v, 80), ', ') into names from jsonb_array_elements_text(x->'names') v;
    total := total + case q when 5 then 4000 else 7500 end;
    lines := lines || to_jsonb('Pack of ' || q || ': ' || names);
  end loop;
  if jsonb_typeof(items->'custom') = 'object' then
    t := left(trim(coalesce(items->'custom'->>'text', '')), 600);
    select * into z from public.sizes where label = items->'custom'->>'size';
    if z.label is null or z.custom_price is null then raise exception 'Choose a size for the custom sticker.'; end if;
    -- A custom sticker inside a pack is already paid for by the pack price.
    if not coalesce((items->'custom'->>'in_pack')::boolean, false) or jsonb_array_length(coalesce(items->'packs', '[]')) = 0 then
      total := total + z.custom_price;
      lines := lines || to_jsonb('Custom sticker, ' || z.label || ' cm' || case when t <> '' then ': ' || t else '' end);
    end if;
    job := jsonb_build_object('size', z.label, 'text', t, 'approval', 'waiting');
  end if;
  if total = 0 then raise exception 'Your cart is empty.'; end if;
  for x in select * from jsonb_array_elements(coalesce(items->'rewards', '[]')) loop
    lines := lines || to_jsonb(left(x #>> '{}', 60) || ' (reward, check before printing)');
  end loop;
  if cts and total < 5000 then raise exception 'CTS delivery starts at MK 5,000.'; end if;

  insert into public.orders (request_key, user_id, guest, name, phone, place, branch, lines, total, custom)
  values (request, me, me is null, n, ph, spot, case when cts then trim(branch) end, lines, total, job) returning * into o;
  if me is not null then
    update public.profiles set verified = verified and phone is not distinct from ph, phone = ph where id = me;
  end if;
  return public.order_json(o);
end $$;

create or replace function public.keep_pack(draw uuid) returns int language plpgsql security definer set search_path = '' as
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
    update public.play set pity = case when (select count(*) from jsonb_array_elements_text(d.ids) v where v like 'custom-%') >= 2 then 0 else pity + 1 end where user_id = me;
  end if;
  select pity into n from public.play where user_id = me;
  return n;
end $$;

create or replace function public.spin_pack(size int, mode text default 'random', fav jsonb default '[]')
returns jsonb language plpgsql security definer set search_path = '' as
$$
declare
  me uuid := auth.uid(); p public.play; t date := public.today(); used int; rest date;
  weights numeric[] := array[0.5, 0.3, 0.2]; r numeric; kind text; customs int; foryou int; pityhit boolean;
  i int; k int; out_ids text[] := '{}'; pool text[]; sub text[]; favs text[] := '{}'; pick_anime text; total_w numeric; draw_id uuid;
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

  if jsonb_typeof(fav) = 'array' then
    select coalesce(array_agg(left(v, 60)), '{}') into favs from (select v from jsonb_array_elements_text(fav) v limit 3) q;
  end if;

  -- One roll decides the whole pack: 85 in 100 Common, 12 Elite, 3 Legendary.
  pityhit := p.pity >= 30;
  r := random();
  kind := case when pityhit or r < 0.03 then 'legendary' when r < 0.15 then 'elite' else 'common' end;
  customs := case kind when 'legendary' then (case size when 5 then 2 else 3 end) when 'elite' then 1 else 0 end;
  foryou := case when kind = 'legendary' then (case size when 5 then 3 else 5 end) else (case size when 5 then 2 else 3 end) end;

  for i in 1 .. size - customs loop
    select array_agg(s.id) into pool from public.stickers s
      where not s.off and not (s.source = 'ordered' and s.stock <= 0) and s.id <> all (out_ids);
    if pool is null then raise exception 'No stickers are available to spin right now.'; end if;
    if i <= foryou and coalesce(array_length(favs, 1), 0) > 0 then
      total_w := 0; for k in 1 .. array_length(favs, 1) loop total_w := total_w + weights[k]; end loop;
      r := random() * total_w; pick_anime := favs[1];
      for k in 1 .. array_length(favs, 1) loop r := r - weights[k]; if r <= 0 then pick_anime := favs[k]; exit; end if; end loop;
      select array_agg(s.id) into sub from public.stickers s where s.id = any (pool) and (s.anime = pick_anime or s.topic = pick_anime);
      -- If that pick has nothing left, any of the other picks will do.
      if sub is null then
        select array_agg(s.id) into sub from public.stickers s where s.id = any (pool) and (s.anime = any (favs) or s.topic = any (favs));
      end if;
      if sub is not null then pool := sub; end if;
    end if;
    out_ids := out_ids || pool[1 + floor(random() * array_length(pool, 1))::int];
  end loop;
  for i in 1 .. customs loop out_ids := out_ids || ('custom-' || (size - customs + i - 1)); end loop;

  -- A second spin replaces the first one that was not kept.
  delete from public.draws where user_id = me and not kept;
  insert into public.draws (user_id, size, ids, pity_hit) values (me, size, to_jsonb(out_ids), pityhit) returning id into draw_id;
  update public.play set spin_day = p.spin_day, spun5 = p.spun5, spun10 = p.spun10, rest5 = p.rest5, rest10 = p.rest10,
    rounds = p.rounds, rounds_last = p.rounds_last, bonus = p.bonus,
    streak = p.streak, streak_best = p.streak_best, streak_last = p.streak_last where user_id = me;
  return jsonb_build_object('draw', draw_id, 'ids', to_jsonb(out_ids), 'size', size, 'pityHit', pityhit);
end $$;

create or replace function public.order_now(request uuid, buyer_name text, buyer_phone text, place text, branch text, items jsonb)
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
    select jsonb_agg(case when v like 'custom-%' then 'Custom sticker' else coalesce((select s.name from public.stickers s where s.id = v), 'Sticker') end order by o)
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
