alter table public.stickers add column if not exists gender text check (gender in ('girls', 'guys'));
