-- Stickers, stock, shared likes. Run once, after 0003.
create table public.stickers (
  id text primary key, name text not null, topic text not null, anime text not null default 'Other',
  tier text not null default 'common' check (tier in ('common','rare','epic')), image text not null,
  source text not null default 'made' check (source in ('ordered','made')),
  stock int not null default 0 check (stock >= 0), days int not null default 3 check (days between 1 and 60),
  off boolean not null default false
);
insert into public.stickers (id,name,topic,anime,tier,image) values
('s01','Quotes 01','Anime','Quotes','common','/stickers/s01.jpg'),
('s02','Other 02','Anime','Other','common','/stickers/s02.jpg'),
('s03','Attack on Titan 03','Anime','Attack on Titan','rare','/stickers/s03.jpg'),
('s05','Quotes 05','Anime','Quotes','common','/stickers/s05.jpg'),
('s06','Other 06','Anime','Other','epic','/stickers/s06.jpg'),
('s07','Quotes 07','Anime','Quotes','common','/stickers/s07.jpg'),
('s08','Attack on Titan 08','Anime','Attack on Titan','common','/stickers/s08.jpg'),
('s09','Other 09','Anime','Other','rare','/stickers/s09.jpg'),
('s10','Attack on Titan 10','Anime','Attack on Titan','common','/stickers/s10.jpg'),
('s11','Bleach 11','Anime','Bleach','common','/stickers/s11.jpg'),
('s12','Attack on Titan 12','Anime','Attack on Titan','epic','/stickers/s12.jpg'),
('s13','Attack on Titan 13','Anime','Attack on Titan','common','/stickers/s13.jpg'),
('s14','Other 14','Anime','Other','common','/stickers/s14.jpg'),
('s15','Berserk 15','Anime','Berserk','rare','/stickers/s15.jpg'),
('s16','Other 16','Anime','Other','common','/stickers/s16.jpg'),
('s18','Frieren: Beyond Journey''s End 18','Anime','Frieren: Beyond Journey''s End','epic','/stickers/s18.jpg'),
('s19','Frieren: Beyond Journey''s End 19','Anime','Frieren: Beyond Journey''s End','common','/stickers/s19.jpg'),
('s20','Frieren: Beyond Journey''s End 20','Anime','Frieren: Beyond Journey''s End','common','/stickers/s20.jpg'),
('s21','Frieren: Beyond Journey''s End 21','Anime','Frieren: Beyond Journey''s End','rare','/stickers/s21.jpg'),
('s22','Naruto 22','Anime','Naruto','common','/stickers/s22.jpg'),
('s23','Naruto 23','Anime','Naruto','common','/stickers/s23.jpg'),
('s24','Naruto 24','Anime','Naruto','epic','/stickers/s24.jpg'),
('s25','Naruto 25','Anime','Naruto','common','/stickers/s25.jpg'),
('s26','Berserk 26','Anime','Berserk','common','/stickers/s26.jpg'),
('s27','Berserk 27','Anime','Berserk','rare','/stickers/s27.jpg'),
('s28','The Apothecary Diaries 28','Anime','The Apothecary Diaries','common','/stickers/s28.jpg'),
('s29','The Apothecary Diaries 29','Anime','The Apothecary Diaries','common','/stickers/s29.jpg'),
('s30','Bleach 30','Anime','Bleach','epic','/stickers/s30.jpg'),
('s31','Bleach 31','Anime','Bleach','common','/stickers/s31.jpg'),
('s32','Bleach 32','Anime','Bleach','common','/stickers/s32.jpg'),
('s33','Bleach 33','Anime','Bleach','rare','/stickers/s33.jpg'),
('s34','Bleach 34','Anime','Bleach','common','/stickers/s34.jpg'),
('s35','Bleach 35','Anime','Bleach','common','/stickers/s35.jpg'),
('s36','Attack on Titan 36','Anime','Attack on Titan','epic','/stickers/s36.jpg'),
('s37','Attack on Titan 37','Anime','Attack on Titan','common','/stickers/s37.jpg'),
('s38','Other 38','Anime','Other','common','/stickers/s38.jpg'),
('s39','One Piece 39','Anime','One Piece','rare','/stickers/s39.jpg'),
('s43','One Piece 43','Anime','One Piece','common','/stickers/s43.jpg'),
('s44','One Piece 44','Anime','One Piece','common','/stickers/s44.jpg'),
('s45','One Piece 45','Anime','One Piece','rare','/stickers/s45.jpg'),
('s46','One Piece 46','Anime','One Piece','common','/stickers/s46.jpg'),
('s47','Quotes 47','Anime','Quotes','common','/stickers/s47.jpg'),
('s48','Other 48','Anime','Other','epic','/stickers/s48.jpg'),
('s49','Other 49','Anime','Other','common','/stickers/s49.jpg'),
('s50','Quotes 50','Anime','Quotes','common','/stickers/s50.jpg'),
('s51','One Piece 51','Anime','One Piece','rare','/stickers/s51.jpg'),
('s52','Attack on Titan 52','Anime','Attack on Titan','common','/stickers/s52.jpg'),
('memes-1','Memes 1','Memes','Other','common','/stickers/topics/memes-1.svg'),
('memes-2','Memes 2','Memes','Other','common','/stickers/topics/memes-2.svg'),
('memes-3','Memes 3','Memes','Other','rare','/stickers/topics/memes-3.svg'),
('coding-1','Coding 1','Coding','Other','common','/stickers/topics/coding-1.svg'),
('coding-2','Coding 2','Coding','Other','common','/stickers/topics/coding-2.svg'),
('coding-3','Coding 3','Coding','Other','epic','/stickers/topics/coding-3.svg'),
('engineering-1','Engineering 1','Engineering','Other','common','/stickers/topics/engineering-1.svg'),
('engineering-2','Engineering 2','Engineering','Other','common','/stickers/topics/engineering-2.svg'),
('engineering-3','Engineering 3','Engineering','Other','rare','/stickers/topics/engineering-3.svg'),
('finance-1','Finance 1','Finance','Other','common','/stickers/topics/finance-1.svg'),
('finance-2','Finance 2','Finance','Other','common','/stickers/topics/finance-2.svg'),
('finance-3','Finance 3','Finance','Other','epic','/stickers/topics/finance-3.svg'),
('accounting-1','Accounting 1','Accounting','Other','common','/stickers/topics/accounting-1.svg'),
('accounting-2','Accounting 2','Accounting','Other','common','/stickers/topics/accounting-2.svg'),
('accounting-3','Accounting 3','Accounting','Other','rare','/stickers/topics/accounting-3.svg'),
('business-1','Business 1','Business','Other','common','/stickers/topics/business-1.svg'),
('business-2','Business 2','Business','Other','common','/stickers/topics/business-2.svg'),
('business-3','Business 3','Business','Other','epic','/stickers/topics/business-3.svg'),
('health-1','Health 1','Health','Other','common','/stickers/topics/health-1.svg'),
('health-2','Health 2','Health','Other','common','/stickers/topics/health-2.svg'),
('health-3','Health 3','Health','Other','rare','/stickers/topics/health-3.svg');
create table public.reactions (
  sticker_id text references public.stickers on delete cascade, visitor uuid,
  kind text check (kind in ('like','notify')), phone text, created_at timestamptz not null default now(),
  primary key (sticker_id, visitor, kind)
);
alter table public.stickers enable row level security;
alter table public.reactions enable row level security;
create policy "anyone sees stickers" on public.stickers for select using (true);
create policy "admin manages stickers" on public.stickers for all using (public.is_admin()) with check (public.is_admin());
create policy "admin reads reactions" on public.reactions for select using (public.is_admin());
create policy "admin clears reactions" on public.reactions for delete using (public.is_admin());
grant select on public.stickers to anon, authenticated;
grant insert, update on public.stickers to authenticated;
grant select, delete on public.reactions to authenticated;

create function public.shop() returns jsonb language sql stable security definer set search_path = '' as
$$
  select coalesce(jsonb_agg(to_jsonb(s) || jsonb_build_object('likes',
    (select count(*) from public.reactions r where r.sticker_id = s.id and r.kind = 'like'),
    'hot', (select count(*) from public.reactions r where r.sticker_id = s.id and r.kind = 'like' and r.created_at > now() - interval '30 days'))
    order by s.id), '[]') from public.stickers s
$$;
create function public.react(sticker text, who uuid, what text, is_on boolean, number text default null) returns void
language plpgsql security definer set search_path = '' as
$$
declare ph text := public.norm_phone(number);
begin
  if not is_on then delete from public.reactions where sticker_id = sticker and visitor = who and kind = what; return; end if;
  if what = 'notify' and ph is null then raise exception 'Enter a Malawi WhatsApp number.'; end if;
  if (select count(*) from public.reactions where visitor = who and created_at > now() - interval '1 minute') >= 60 then raise exception 'Slow down a little.'; end if;
  insert into public.reactions (sticker_id, visitor, kind, phone) values (sticker, who, what, ph) on conflict do nothing;
end $$;

-- Stock is taken in the same step as the order, with the sticker locked, so two people cannot buy the last one.
alter table public.orders add column taken jsonb not null default '{}';
create function public.order_with_stock(request uuid, buyer_name text, buyer_phone text, place text, branch text, items jsonb)
returns jsonb language plpgsql security definer set search_path = '' as
$$
declare had boolean; res jsonb; w record; s public.stickers; n int; took jsonb := '{}';
begin
  perform pg_advisory_xact_lock(hashtext(request::text));
  had := exists (select 1 from public.orders where request_key = request);
  res := public.place_order(request, buyer_name, buyer_phone, place, branch, items);
  if had then return res; end if;
  for w in
    select id, sum(q)::int q from (
      select x->>'id' id, (x->>'qty')::int q from jsonb_array_elements(coalesce(items->'singles','[]')) x
      union all
      select v, 1 from jsonb_array_elements(coalesce(items->'packs','[]')) p, jsonb_array_elements_text(coalesce(p->'ids','[]')) v
    ) t where id is not null group by id order by id
  loop
    select * into s from public.stickers where id = w.id for update;
    if not found then continue; end if;
    if s.off or (s.source = 'ordered' and s.stock < w.q) then
      raise exception '% is sold out or has too few left. Change your cart.', s.name;
    end if;
    n := least(s.stock, w.q);
    update public.stickers set stock = stock - n where id = s.id;
    took := took || jsonb_build_object(s.id, n);
  end loop;
  update public.orders set taken = took where id = res->>'id';
  return res;
end $$;
revoke execute on function public.place_order(uuid,text,text,text,text,jsonb) from public, anon, authenticated;

-- Cancelling puts stock back; reopening takes it again.
create function public.restock() returns trigger language plpgsql security definer set search_path = '' as
$$
declare k text; v int; dir int := case when new.status = 'Cancelled' then 1 else -1 end;
begin
  for k, v in select key, value::int from jsonb_each_text(new.taken) loop
    update public.stickers set stock = greatest(stock + dir * v, 0) where id = k;
  end loop;
  return new;
end $$;
create trigger on_cancel after update of status on public.orders for each row
when ((old.status = 'Cancelled') <> (new.status = 'Cancelled')) execute function public.restock();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('stickers', 'stickers', true, 1048576, array['image/jpeg','image/png','image/webp']);
create policy "admin adds sticker pictures" on storage.objects for insert with check (bucket_id = 'stickers' and public.is_admin());
