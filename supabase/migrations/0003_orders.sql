-- Orders, payments and custom uploads. Run once, after 0001 and 0002.

-- A phone can be shared, so a number no longer has to be unique. Orders belong to accounts, never to numbers.
alter table public.profiles drop constraint if exists profiles_phone_key;

create function public.norm_phone(raw text) returns text language sql immutable set search_path = '' as
$$
  with a as (select regexp_replace(coalesce(raw, ''), '\D', '', 'g') d),
  b as (select case when d like '00265%' then substr(d, 6) when d like '265%' then substr(d, 4) else d end d from a),
  c as (select case when d like '0%' then substr(d, 2) else d end d from b)
  select case when length(d) = 9 then '265' || d end from c
$$;

-- The server's own price list. Prices sent by a phone are ignored.
create table public.sizes (label text primary key, price int not null, custom_price int);
insert into public.sizes values
  ('3 x 5',800,null),('4 x 4',800,null),('4 x 6',950,1425),('4.8 x 6',1000,1500),('6 x 8',1500,2250),
  ('A7',2000,3000),('10 x 12',2600,3900),('A6',3000,4500),('12 x 16',3450,5175),('A5',4650,6975),('A4',6550,9825);

create table public.orders (
  id text primary key default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
  request_key uuid not null unique,
  user_id uuid references auth.users on delete set null,
  guest boolean not null,
  name text not null,
  phone text not null,
  place text not null,
  branch text,
  lines jsonb not null,
  total int not null,
  delivery_fee int not null default 0 check (delivery_fee >= 0),
  status text not null default 'Sent' check (status in ('Sent','Paid','Delivered','Cancelled')),
  custom jsonb,
  review jsonb,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.orders on delete restrict,
  amount int not null check (amount <> 0),        -- a refund is a negative amount
  method text not null,
  reference text unique,
  created_at timestamptz not null default now()
);

alter table public.sizes enable row level security;
alter table public.orders enable row level security;
alter table public.payments enable row level security;
create policy "anyone reads prices" on public.sizes for select using (true);
-- Customers never read the tables directly; they go through the functions below.
create policy "admin reads orders" on public.orders for select using (public.is_admin());
create policy "admin edits orders" on public.orders for update using (public.is_admin()) with check (public.is_admin());
create policy "admin reads payments" on public.payments for select using (public.is_admin());
create policy "admin records payments" on public.payments for insert with check (public.is_admin());
grant select on public.sizes to anon, authenticated;
grant select, update on public.orders to authenticated;
grant select, insert on public.payments to authenticated;

-- Paid follows the money: enough received makes it Paid, a refund below the total sends it back to Sent.
create function public.apply_payment() returns trigger language plpgsql security definer set search_path = '' as
$$
declare got int;
begin
  select coalesce(sum(amount), 0) into got from public.payments where order_id = new.order_id;
  update public.orders set status = 'Paid', paid_at = now() where id = new.order_id and status = 'Sent' and got >= total + delivery_fee;
  update public.orders set status = 'Sent', paid_at = null where id = new.order_id and status = 'Paid' and got < total + delivery_fee;
  return new;
end $$;
create trigger on_payment after insert on public.payments for each row execute function public.apply_payment();

-- Unpaid orders cancel after a week. Orders with any money on them are left alone.
create function public.expire_orders() returns void language sql security definer set search_path = '' as
$$
  update public.orders o set status = 'Cancelled'
  where o.status = 'Sent' and o.created_at < now() - interval '7 days'
    and not exists (select 1 from public.payments p where p.order_id = o.id)
$$;

create function public.order_json(o public.orders) returns jsonb language sql stable set search_path = '' as
$$
  select jsonb_build_object('id', o.id, 'token', o.request_key, 'date', floor(extract(epoch from o.created_at) * 1000),
    'paidAt', floor(extract(epoch from o.paid_at) * 1000), 'lines', o.lines, 'status', o.status, 'total', o.total,
    'fee', o.delivery_fee, 'name', o.name, 'number', '0' || substr(o.phone, 4), 'place', o.place, 'branch', o.branch,
    'custom', o.custom, 'review', o.review)
$$;

-- items: {"singles":[{"name","size","qty"}], "packs":[{"size":5|10,"names":[]}], "rewards":[""], "custom":{"size","text"}}
create function public.place_order(request uuid, buyer_name text, buyer_phone text, place text, branch text, items jsonb)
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
    total := total + case q when 5 then 4000 else 8000 end;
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

-- Logged in: your own orders only. Guest: only orders whose secret key is on this phone.
create function public.my_orders(keys uuid[] default '{}') returns jsonb language plpgsql security definer set search_path = '' as
$$
begin
  perform public.expire_orders();
  return (select coalesce(jsonb_agg(public.order_json(o) order by o.created_at desc), '[]') from public.orders o
    where case when auth.uid() is null then o.guest and o.request_key = any(keys) else o.user_id = auth.uid() end);
end $$;

create function public.can_touch(o public.orders, token uuid) returns boolean language sql stable set search_path = '' as
$$ select coalesce(o.user_id = auth.uid(), false) or (o.guest and o.request_key = token) $$;

create function public.answer_preview(order_id text, token uuid, ok boolean, note text default '') returns void
language plpgsql security definer set search_path = '' as
$$
begin
  update public.orders o set custom = o.custom || jsonb_build_object('approval', case when ok then 'approved' else 'changes' end, 'note', left(note, 400))
  where o.id = order_id and public.can_touch(o, token) and o.custom->>'approval' = 'ready';
  if not found then raise exception 'There is no preview waiting on this order.'; end if;
end $$;

create function public.leave_review(order_id text, token uuid, stars int, body text) returns void
language plpgsql security definer set search_path = '' as
$$
begin
  update public.orders o set review = jsonb_build_object('stars', stars, 'text', left(trim(body), 500))
  where o.id = order_id and public.can_touch(o, token) and o.status = 'Delivered' and o.review is null
    and stars between 1 and 5 and char_length(trim(body)) >= 3;
  if not found then raise exception 'This order cannot be reviewed.'; end if;
end $$;

-- Saves the WhatsApp number on the account. A changed number has to be verified again.
create function public.set_phone(raw text) returns void language plpgsql security definer set search_path = '' as
$$
declare ph text := public.norm_phone(raw);
begin
  if auth.uid() is null or ph is null then raise exception 'Enter a Malawi WhatsApp number.'; end if;
  update public.profiles set verified = verified and phone is not distinct from ph, phone = ph where id = auth.uid();
end $$;

-- Custom pictures and voice notes: private. Path is order-id/order-key/file.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('custom', 'custom', false, 5242880, array['image/jpeg','image/png','image/webp','audio/webm','audio/mp4','audio/ogg','audio/mpeg']);

create function public.can_upload(path text) returns boolean language sql stable security definer set search_path = '' as
$$
  select exists (select 1 from public.orders o
      where o.id = split_part(path, '/', 1) and o.request_key::text = split_part(path, '/', 2)
        and o.custom is not null and o.status = 'Sent' and o.created_at > now() - interval '7 days')
    and (select count(*) from storage.objects where bucket_id = 'custom' and name like split_part(path, '/', 1) || '/%') < 4
$$;
create policy "upload to own custom order" on storage.objects for insert with check (bucket_id = 'custom' and public.can_upload(name));
create policy "admin reads uploads" on storage.objects for select using (bucket_id = 'custom' and public.is_admin());
create policy "admin deletes uploads" on storage.objects for delete using (bucket_id = 'custom' and public.is_admin());

revoke execute on function public.apply_payment(), public.order_json(public.orders), public.can_touch(public.orders, uuid) from public, anon, authenticated;
