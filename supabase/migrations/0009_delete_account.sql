-- Step 6: delete my account. Run once, after 0008.
create function public.delete_me() returns void language plpgsql security definer set search_path = '' as
$$
declare me uuid := auth.uid(); ph text;
begin
  if me is null then raise exception 'Log in first.'; end if;
  if public.is_admin_account() then raise exception 'An admin account cannot be deleted here.'; end if;
  if exists (select 1 from public.orders o where o.user_id = me and o.status <> 'Delivered'
             and (select coalesce(sum(p.amount), 0) from public.payments p where p.order_id = o.id) > 0) then
    raise exception 'You have a paid order on the way. Delete your account after it arrives, or message us.';
  end if;
  select phone into ph from public.profiles where id = me;
  -- Order amounts stay for the accounts. The personal details go.
  update public.orders set name = 'Deleted account', phone = '', branch = null, review = null, custom = null,
    status = case when status = 'Sent' then 'Cancelled' else status end where user_id = me;
  update public.winners set name = 'Deleted account', show = false where user_id = me;
  delete from public.reactions where phone = ph;
  delete from auth.users where id = me;
end $$;
revoke execute on function public.delete_me() from public, anon;
grant execute on function public.delete_me() to authenticated;
