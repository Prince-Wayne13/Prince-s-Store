-- Email and Google accounts. The WhatsApp number is now asked at checkout, not at sign-up.
alter table public.profiles alter column phone drop not null;
create or replace function public.new_profile() returns trigger language plpgsql security definer set search_path = '' as
$$
declare n text := left(trim(coalesce(new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'full_name', '')), 60);
begin
  insert into public.profiles (id, name) values (new.id, case when char_length(n) < 2 then 'Customer' else n end) on conflict (id) do nothing;
  return new;
end $$;
insert into public.profiles (id, name) select id, 'Customer' from auth.users on conflict (id) do nothing;
grant execute on function public.is_admin_account() to authenticated;
