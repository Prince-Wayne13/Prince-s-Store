-- Onboarding answers (anonymous) for the admin, and "how many times ordered" for the sticker picture ranking.
-- Run once, after 0011.

-- 1. What people told us in Pick your style: topics, favourite anime in order, anime watched.
--    Saved under the random visitor number already kept on the phone. Never a name, email or phone number.
create table public.taste_profiles (visitor uuid primary key, updated_at timestamptz not null default now());
create table public.taste_picks (
  visitor uuid not null references public.taste_profiles on delete cascade,
  kind text not null check (kind in ('topic','rank','watched')),
  name text not null check (char_length(name) between 1 and 80),
  pos int not null default 0,                      -- 1 = favourite for kind 'rank', 0 otherwise
  primary key (visitor, kind, name)
);
create index taste_picks_by_kind on public.taste_picks (kind, name);
alter table public.taste_profiles enable row level security;
alter table public.taste_picks enable row level security;
create policy "admin reads taste profiles" on public.taste_profiles for select using (public.is_admin());
create policy "admin reads taste picks" on public.taste_picks for select using (public.is_admin());
grant select on public.taste_profiles, public.taste_picks to authenticated;

-- The phone sends its whole answer; the old one for that visitor is replaced. Lists are capped so nobody can flood it.
create function public.save_taste(who uuid, topic_list text[], rank_list text[], watched_list text[]) returns void
language plpgsql security definer set search_path = '' as
$$
begin
  if who is null then return; end if;
  insert into public.taste_profiles (visitor) values (who) on conflict (visitor) do update set updated_at = now();
  delete from public.taste_picks where visitor = who;
  insert into public.taste_picks (visitor, kind, name, pos)
    select who, 'topic', t, 0 from (select distinct trim(x) as t from unnest(coalesce(topic_list[1:10], '{}')) x) q
    where t in ('Anime','Memes','Coding','Engineering','Finance','Accounting','Business','Health');
  insert into public.taste_picks (visitor, kind, name, pos)
    select who, 'rank', left(trim(x), 80), o from unnest(coalesce(rank_list[1:50], '{}')) with ordinality as u(x, o)
    where trim(x) <> '' on conflict do nothing;
  insert into public.taste_picks (visitor, kind, name, pos)
    select who, 'watched', left(trim(x), 80), 0 from unnest(coalesce(watched_list[1:400], '{}')) as u(x)
    where trim(x) <> '' on conflict do nothing;
end $$;
grant execute on function public.save_taste(uuid, text[], text[], text[]) to anon, authenticated;

-- The admin boards. Counts only: no visitor number leaves this function.
-- points: 10 for a favourite in 1st place, 9 for 2nd ... 1 for 10th or lower (the same top-10 the shop uses).
create function public.taste_board() returns jsonb language plpgsql stable security definer set search_path = '' as
$$
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  return jsonb_build_object(
    'people', (select count(*) from public.taste_profiles),
    'anime_people', (select count(distinct visitor) from public.taste_picks where kind in ('rank','watched')),
    'topics', (select coalesce(jsonb_agg(jsonb_build_object('name', name, 'n', n) order by n desc, name), '[]') from (
      select name, count(*) as n from public.taste_picks where kind = 'topic' group by name) t),
    'ranked', (select coalesce(jsonb_agg(jsonb_build_object('name', name, 'n', n, 'first', first, 'top3', top3, 'points', points)
      order by points desc, n desc, name), '[]') from (
      select name, count(*) as n, count(*) filter (where pos = 1) as first, count(*) filter (where pos <= 3) as top3,
             sum(greatest(11 - pos, 1)) as points
      from public.taste_picks where kind = 'rank' group by name) t),
    'watched', (select coalesce(jsonb_agg(jsonb_build_object('name', name, 'n', n) order by n desc, name), '[]') from (
      select name, count(*) as n from public.taste_picks where kind = 'watched' group by name) t)
  );
end $$;
grant execute on function public.taste_board() to authenticated;

-- 2. The sticker picture ranking now also counts how many times each sticker was ordered.
--    Orders keep their lines as text ("2 x Naruto 22, A6" and "Pack of 5: a, b, c"), so they are read the same way the money report does.
--    Cancelled orders do not count. A sticker inside a pack counts once.
create or replace function public.sticker_wall() returns jsonb language plpgsql stable security definer set search_path = '' as
$$
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  return coalesce((
    with bought as (
      select m[2] as name, m[1]::int as qty
        from public.orders o, jsonb_array_elements_text(o.lines) l, regexp_match(l, '^(\d+) x (.*), ([^,]+)$') m
       where o.status <> 'Cancelled' and m is not null
      union all
      select n, 1
        from public.orders o, jsonb_array_elements_text(o.lines) l, regexp_match(l, '^Pack of \d+: (.*)$') m, unnest(string_to_array(m[1], ', ')) n
       where o.status <> 'Cancelled' and m is not null),
    counted as (select b.name, sum(b.qty) as qty from bought b group by b.name)
    select jsonb_agg(jsonb_build_object('id', t.id, 'likes', t.likes, 'views', t.views, 'adds', t.adds, 'orders', t.orders)
                     order by t.likes desc, t.orders desc, t.adds desc, t.views desc, t.name)
    from (select s.id, s.name,
      (select count(*) from public.reactions r where r.sticker_id = s.id and r.kind = 'like') as likes,
      (select count(*) from public.sticker_events e where e.sticker_id = s.id and e.kind = 'view') as views,
      (select count(*) from public.sticker_events e where e.sticker_id = s.id and e.kind = 'add') as adds,
      coalesce((select c.qty from counted c where c.name = s.name), 0) as orders
      from public.stickers s) t), '[]'::jsonb);
end $$;
grant execute on function public.sticker_wall() to authenticated;
