-- Limits per internet connection, and a list of site problems. Run once, after 0017.

create table public.hits (who text not null, what text not null, at timestamptz not null default now());
create index on public.hits (who, what, at);
alter table public.hits enable row level security;

-- Who is calling, scrambled. Empty when there is no web request, such as in the SQL editor.
create function public.caller() returns text language plpgsql stable set search_path = '' as
$$
declare h json := nullif(current_setting('request.headers', true), '')::json;
begin
  return md5(nullif(trim(coalesce(h->>'cf-connecting-ip', split_part(h->>'x-forwarded-for', ',', 1))), ''));
end $$;

-- Arguments: name, how many, in how many minutes, and 'stop' to show a message or 'drop' to ignore quietly.
create function public.limit_caller() returns trigger language plpgsql security definer set search_path = '' as
$$
declare c text := public.caller();
begin
  if c is null or public.is_admin() then return new; end if;
  perform pg_advisory_xact_lock(hashtext(c || tg_argv[0]));
  if (select count(*) from public.hits where who = c and what = tg_argv[0] and at > now() - make_interval(mins => tg_argv[2]::int)) >= tg_argv[1]::int then
    if tg_argv[3] = 'drop' then return null; end if;
    raise exception 'Too many tries from your connection. Try again later.';
  end if;
  insert into public.hits (who, what) values (c, tg_argv[0]);
  delete from public.hits where at < now() - interval '1 day';
  return new;
end $$;

create table public.site_errors (
  id uuid primary key default gen_random_uuid(),
  message text not null, page text not null default '', created_at timestamptz not null default now()
);
alter table public.site_errors enable row level security;
create policy "admin reads errors" on public.site_errors for select using (public.is_admin());
grant select on public.site_errors to authenticated;
create function public.report_error(message text, page text) returns void language plpgsql security definer set search_path = '' as
$$
begin
  if (select count(*) from public.site_errors where created_at > now() - interval '1 day') >= 200 then return; end if;
  insert into public.site_errors (message, page) values (left(report_error.message, 300), left(coalesce(report_error.page, ''), 100));
end $$;
grant execute on function public.report_error(text, text) to anon, authenticated;

create trigger limit_it before insert on public.reactions for each row execute function public.limit_caller('like', '100', '60', 'drop');
create trigger limit_it before insert on public.idea_likes for each row execute function public.limit_caller('idea like', '60', '60', 'drop');
create trigger limit_it before insert on public.visits for each row execute function public.limit_caller('visit', '200', '1440', 'drop');
create trigger limit_it before insert on public.sticker_events for each row execute function public.limit_caller('view', '600', '60', 'drop');
create trigger limit_it before insert on public.taste_profiles for each row execute function public.limit_caller('taste', '60', '60', 'drop');
create trigger limit_it before insert on public.site_errors for each row execute function public.limit_caller('error', '10', '60', 'drop');
create trigger limit_it before insert on public.ideas for each row execute function public.limit_caller('idea', '5', '60', 'stop');
create trigger limit_it before insert on public.idea_comments for each row execute function public.limit_caller('comment', '10', '60', 'stop');
create trigger limit_it before insert on public.orders for each row execute function public.limit_caller('order', '10', '60', 'stop');

-- One connection is now held to 10 orders an hour, so the limit for all guests together can be higher.
create or replace function public.limit_guest_orders() returns trigger language plpgsql security definer set search_path = '' as
$$
begin
  if new.guest then
    perform pg_advisory_xact_lock(hashtext('guest orders'));
    if (select count(*) from public.orders where guest and created_at > now() - interval '1 hour') >= 100 then
      raise exception 'We are getting too many orders right now. Log in, or message us on WhatsApp.';
    end if;
  end if;
  return new;
end $$;
