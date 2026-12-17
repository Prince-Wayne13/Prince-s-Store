-- Prince's Store, step 2: accounts, admins, payment details. Every table is closed unless a rule below opens it.

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null check (char_length(name) between 2 and 60),
  phone text not null unique check (phone ~ '^265[0-9]{9}$'),
  verified boolean not null default false,
  verify_code text not null default 'PS-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6)),
  created_at timestamptz not null default now()
);
create table public.admins (user_id uuid primary key references auth.users on delete cascade);
create table public.payment_methods (
  id uuid primary key default gen_random_uuid(),
  label text not null check (char_length(trim(label)) between 1 and 60),
  number text not null check (char_length(trim(number)) between 1 and 60),
  name text not null default '',
  position int not null default 0
);

alter table public.profiles enable row level security;
alter table public.admins enable row level security;
alter table public.payment_methods enable row level security;

-- Is this user on the admin list? Only used to decide whether to ask for the authenticator code.
create function public.is_admin_account() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;
-- Admin powers need the list AND a session that passed the authenticator code (aal2).
create function public.is_admin() returns boolean language sql stable security definer set search_path = '' as
$$ select public.is_admin_account() and coalesce(auth.jwt()->>'aal', '') = 'aal2' $$;

-- The database makes the profile, taking the number from the login itself, so nobody can mark themselves verified.
create function public.new_profile() returns trigger language plpgsql security definer set search_path = '' as
$$
declare n text := left(trim(coalesce(new.raw_user_meta_data->>'name', '')), 60);
begin
  if new.email ~ '^265[0-9]{9}@phone\.princesstore\.app$' then
    insert into public.profiles (id, name, phone)
    values (new.id, case when char_length(n) < 2 then 'Customer' else n end, split_part(new.email, '@', 1));
  end if;
  return new;
end $$;
create trigger on_signup after insert on auth.users for each row execute function public.new_profile();

create policy "read own profile" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "admin edits profiles" on public.profiles for update using (public.is_admin()) with check (public.is_admin());
create policy "anyone reads payment details" on public.payment_methods for select using (true);
create policy "admin manages payment details" on public.payment_methods for all using (public.is_admin()) with check (public.is_admin());

-- Saves the whole list in one go, so a dropped connection cannot leave half a list.
create function public.set_payment_methods(items jsonb) returns void language plpgsql security invoker set search_path = '' as
$$
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  delete from public.payment_methods where true;
  insert into public.payment_methods (label, number, name, position)
  select trim(x->>'label'), trim(x->>'number'), trim(coalesce(x->>'name', '')), i
  from jsonb_array_elements(items) with ordinality as t(x, i);
end $$;

grant select, update on public.profiles to authenticated;
grant select on public.payment_methods to anon, authenticated;
grant insert, update, delete on public.payment_methods to authenticated;

insert into public.payment_methods (label, number, position) values ('TNM Mpamba', '0990456890', 1), ('National Bank', '1011004772', 2);
