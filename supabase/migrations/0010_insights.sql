-- Restock dates and anonymous sticker counts for the admin Insights tab. Run once, after 0009.

-- 1. A restock date the admin can set on a sold-out sticker. The shop shows it only when it is set.
alter table public.stickers add column restock_on date;

-- 2. What people look at, add and remove. A random visitor id and a count, never a name or a number.
create table public.sticker_events (
  id bigint generated always as identity primary key,
  sticker_id text not null references public.stickers on delete cascade,
  visitor uuid not null,
  kind text not null check (kind in ('view','add','remove')),
  created_at timestamptz not null default now()
);
create index sticker_events_by_kind on public.sticker_events (kind, sticker_id);
alter table public.sticker_events enable row level security;
create policy "admin reads events" on public.sticker_events for select using (public.is_admin());
grant select on public.sticker_events to authenticated;

create function public.sticker_event(sticker text, who uuid, what text) returns void
language plpgsql security definer set search_path = '' as
$$
begin
  if what not in ('view','add','remove') then return; end if;
  if (select count(*) from public.sticker_events where visitor = who and created_at > now() - interval '1 minute') >= 60 then return; end if;
  insert into public.sticker_events (sticker_id, visitor, kind) select id, who, what from public.stickers where id = sticker;
end $$;
grant execute on function public.sticker_event(text, uuid, text) to anon, authenticated;

-- 3. Rankings for the admin. Counts only: no visitor, name or phone number leaves this function.
create function public.insights() returns jsonb language plpgsql stable security definer set search_path = '' as
$$
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  return jsonb_build_object(
    'anime_liked', (select coalesce(jsonb_agg(jsonb_build_object('name', name, 'n', n) order by n desc), '[]') from (
      select case when s.anime = 'Other' then 'More anime' else s.anime end as name, count(*) as n
      from public.reactions r join public.stickers s on s.id = r.sticker_id
      where r.kind = 'like' and s.topic = 'Anime' group by 1 order by n desc limit 10) t),
    'stickers_liked', (select coalesce(jsonb_agg(jsonb_build_object('name', name, 'n', n) order by n desc), '[]') from (
      select s.name, count(*) as n from public.reactions r join public.stickers s on s.id = r.sticker_id
      where r.kind = 'like' group by s.name order by n desc limit 10) t),
    'stickers_added', (select coalesce(jsonb_agg(jsonb_build_object('name', name, 'n', n) order by n desc), '[]') from (
      select s.name, count(*) as n from public.sticker_events e join public.stickers s on s.id = e.sticker_id
      where e.kind = 'add' group by s.name order by n desc limit 10) t),
    'collections_viewed', (select coalesce(jsonb_agg(jsonb_build_object('name', name, 'n', n) order by n desc), '[]') from (
      select case when s.topic = 'Anime' then (case when s.anime = 'Other' then 'More anime' else s.anime end) else s.topic end as name, count(*) as n
      from public.sticker_events e join public.stickers s on s.id = e.sticker_id
      where e.kind = 'view' group by 1 order by n desc limit 10) t)
  );
end $$;
grant execute on function public.insights() to authenticated;
