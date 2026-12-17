-- Shared suggestions and reviews, and a date on stickers for "new". Run once, after 0004.
alter table public.stickers add column created_at timestamptz not null default now();
create table public.ideas (id uuid primary key default gen_random_uuid(), visitor uuid not null, body text not null check (char_length(body) between 3 and 300),
  state text not null default 'pending' check (state in ('pending','posted','hidden')), mark text check (mark in ('Planned','Added')), created_at timestamptz not null default now());
create table public.idea_likes (idea uuid references public.ideas on delete cascade, visitor uuid, primary key (idea, visitor));
create table public.idea_comments (id uuid primary key default gen_random_uuid(), idea uuid not null references public.ideas on delete cascade,
  visitor uuid not null, body text not null check (char_length(body) between 1 and 300), created_at timestamptz not null default now());
alter table public.ideas enable row level security;
alter table public.idea_likes enable row level security;
alter table public.idea_comments enable row level security;
create policy "admin ideas" on public.ideas for all using (public.is_admin()) with check (public.is_admin());
create policy "admin comments" on public.idea_comments for all using (public.is_admin()) with check (public.is_admin());
grant select, update on public.ideas to authenticated;
grant select, delete on public.idea_comments to authenticated;

create function public.board(who uuid) returns jsonb language sql stable security definer set search_path = '' as
$$
  select coalesce(jsonb_agg(jsonb_build_object('id', i.id, 'text', i.body, 'state', i.state, 'mark', i.mark,
    'likes', (select count(*) from public.idea_likes l where l.idea = i.id),
    'liked', exists (select 1 from public.idea_likes l where l.idea = i.id and l.visitor = who),
    'comments', (select coalesce(jsonb_agg(c.body order by c.created_at), '[]') from public.idea_comments c where c.idea = i.id))
    order by i.created_at desc), '[]')
  from (select * from public.ideas where state = 'posted' or (state = 'pending' and visitor = who) order by created_at desc limit 100) i
$$;
-- Limits: 5 an hour per phone, and 200 an hour in total so a script cannot flood the list.
create function public.post_idea(who uuid, body text) returns void language plpgsql security definer set search_path = '' as
$$
begin
  if (select count(*) from public.ideas where visitor = who and created_at > now() - interval '1 hour') >= 5
     or (select count(*) from public.ideas where created_at > now() - interval '1 hour') >= 200 then raise exception 'Too many suggestions. Try again later.'; end if;
  insert into public.ideas (visitor, body, state) values (who, left(trim(body), 300),
    case when exists (select 1 from public.profiles where id = auth.uid() and verified) then 'posted' else 'pending' end);
end $$;
create function public.like_idea(who uuid, target uuid, is_on boolean) returns void language plpgsql security definer set search_path = '' as
$$
begin
  if not is_on then delete from public.idea_likes where idea = target and visitor = who; return; end if;
  insert into public.idea_likes select id, who from public.ideas where id = target and state = 'posted' on conflict do nothing;
end $$;
create function public.comment_idea(who uuid, target uuid, body text) returns void language plpgsql security definer set search_path = '' as
$$
begin
  if (select count(*) from public.idea_comments where visitor = who and created_at > now() - interval '1 hour') >= 5
     or (select count(*) from public.idea_comments where created_at > now() - interval '1 hour') >= 200 then raise exception 'Too many comments. Try again later.'; end if;
  insert into public.idea_comments (idea, visitor, body) select id, who, left(trim(comment_idea.body), 300) from public.ideas where id = target and state = 'posted';
end $$;
-- Only the first name, stars and words leave the orders table.
create function public.reviews() returns jsonb language sql stable security definer set search_path = '' as
$$
  select coalesce(jsonb_agg(x), '[]') from (select jsonb_build_object('name', split_part(name, ' ', 1), 'stars', (review->>'stars')::int, 'text', review->>'text') x
    from public.orders where review is not null and not coalesce((review->>'hidden')::boolean, false) order by created_at desc limit 3) t
$$;
