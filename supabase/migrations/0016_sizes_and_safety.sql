-- New sizes, a limit on guest orders, and removing uploads with an account. Run once, after 0015.

delete from public.sizes where true;
insert into public.sizes values
  ('3.5 x 5.5',800,null),('4 x 4',800,null),('4 x 6',1000,1500),('5 x 7',1500,2250),
  ('Phone back',2400,3600),('A5',4650,6975),('A4',6550,9825);

-- At most 30 guest orders an hour, so made-up numbers cannot flood the list.
create function public.limit_guest_orders() returns trigger language plpgsql security definer set search_path = '' as
$$
begin
  if new.guest then
    perform pg_advisory_xact_lock(hashtext('guest orders'));
    if (select count(*) from public.orders where guest and created_at > now() - interval '1 hour') >= 30 then
      raise exception 'We are getting too many orders right now. Log in, or message us on WhatsApp.';
    end if;
  end if;
  return new;
end $$;
create trigger guest_limit before insert on public.orders for each row execute function public.limit_guest_orders();

create function public.owns_upload(path text) returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.orders o where o.id = split_part(path, '/', 1) and o.user_id = auth.uid()) $$;
create policy "owner sees own uploads" on storage.objects for select using (bucket_id = 'custom' and public.owns_upload(name));
create policy "owner removes own uploads" on storage.objects for delete using (bucket_id = 'custom' and public.owns_upload(name));

create function public.my_upload_paths() returns jsonb language plpgsql security definer set search_path = '' as
$$
begin
  if auth.uid() is null then raise exception 'Log in first.'; end if;
  if public.is_admin_account() then raise exception 'An admin account cannot be deleted here.'; end if;
  if exists (select 1 from public.orders o where o.user_id = auth.uid() and o.status <> 'Delivered'
             and (select coalesce(sum(p.amount), 0) from public.payments p where p.order_id = o.id) > 0) then
    raise exception 'You have a paid order on the way. Delete your account after it arrives, or message us.';
  end if;
  return (select coalesce(jsonb_agg(f.name), '[]') from storage.objects f where f.bucket_id = 'custom' and public.owns_upload(f.name));
end $$;
revoke execute on function public.my_upload_paths() from public, anon;
grant execute on function public.my_upload_paths() to authenticated;
