-- Admin picture ranking: every sticker with how many people liked, viewed and added it, most liked first.
-- Counts only. No visitor, name or phone number leaves this function. Run once, after 0010.
create or replace function public.sticker_wall() returns jsonb language plpgsql stable security definer set search_path = '' as
$$
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'likes', likes, 'views', views, 'adds', adds) order by likes desc, adds desc, views desc, name) from (
    select s.id, s.name,
      (select count(*) from public.reactions r where r.sticker_id = s.id and r.kind = 'like') as likes,
      (select count(*) from public.sticker_events e where e.sticker_id = s.id and e.kind = 'view') as views,
      (select count(*) from public.sticker_events e where e.sticker_id = s.id and e.kind = 'add') as adds
    from public.stickers s) t), '[]'::jsonb);
end $$;
grant execute on function public.sticker_wall() to authenticated;
