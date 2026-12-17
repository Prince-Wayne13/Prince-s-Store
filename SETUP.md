# Turning on real accounts (Supabase)
Until these steps are done the site runs in **test mode**: accounts and payment details are saved on one phone only.

1. Create a project at supabase.com.
2. SQL Editor: paste `supabase/migrations/0001_foundation.sql` and run it.
3. Authentication, Providers: turn on **Phone** and turn **off** phone confirmation (numbers are checked on WhatsApp instead). If it insists on an SMS provider, stop and ask.
4. Make your own account on the site's Log in page, then in the SQL Editor run (with your number):
   `insert into public.admins select id from auth.users where phone = '265XXXXXXXXX';`
5. In your hosting settings add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (Project Settings, API), then redeploy. Never add the service role key.
