-- Foundation: accounts, admins, payment details. Rows are closed by default.
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null check (char_length(name) between 2 and 60),
  phone text not null unique,
  verified boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.admins (user_id uuid primary key references auth.users on delete cascade);
create table public.payment_methods (
  id uuid primary key default gen_random_uuid(),
  label text not null, number text not null, holder text not null default '', position int not null default 0
);
alter table public.profiles enable row level security;
alter table public.admins enable row level security;
alter table public.payment_methods enable row level security;

create function public.is_admin() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

-- A profile is made by the database, so nobody can set their own "verified" or take another number.
create function public.new_profile() returns trigger language plpgsql security definer set search_path = '' as
$$ begin
  insert into public.profiles (id, name, phone) values (new.id, coalesce(nullif(trim(new.raw_user_meta_data->>'name'), ''), 'Customer'), new.phone);
  return new;
end $$;
create trigger on_signup after insert on auth.users for each row when (new.phone is not null) execute function public.new_profile();

create policy "read own profile" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "admin edits profiles" on public.profiles for update using (public.is_admin()) with check (public.is_admin());
create policy "anyone reads payment details" on public.payment_methods for select using (true);
create policy "admin manages payment details" on public.payment_methods for all using (public.is_admin()) with check (public.is_admin());

insert into public.payment_methods (label, number, position) values ('TNM Mpamba', '0990456890', 1), ('National Bank', '1011004772', 2);
