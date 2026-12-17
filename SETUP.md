# Turning on real accounts

Until you do this the site stays in test mode (everything saved on one phone). About six steps.

1. **Make the project.** Go to supabase.com, sign up, press *New project*.
2. **Make the tables.** In Supabase open *SQL Editor*, paste everything from `supabase/migrations/0001_foundation.sql`, press *Run*.
3. **Sign-in.** Run `supabase/migrations/0002_email_google.sql` too. Under *Authentication → URL Configuration* set the Site URL to your site and add it (and `http://localhost:5173/**`) to Redirect URLs. Under *Providers* enable **Google** with a client ID and secret from Google Cloud. For reset emails to reach customers, set up *SMTP*.
4. **Make yourself admin.** *Authentication → Users → Add user*: your real email, a strong password, auto-confirm on. Then in *SQL Editor* run this with your email:
   ```sql
   insert into public.admins select id from auth.users where email = 'you@example.com';
   ```
5. **Give the site its two keys.** Copy `.env.example` to `.env.local` and fill in the Project URL and the **anon / publishable** key from Supabase. Add the same two in your hosting's environment variables and redeploy. **Never put the secret or service_role key in the site.**
6. **Log in as admin.** Open the site at `#/admin`, log in, scan the QR code with Google Authenticator, type the code. Do this straight away, before you share the site.

## Check it worked
- [ ] Create a customer account on your phone, then log in with it on another phone.
- [ ] Change a payment number in Admin → Payments. It changes on the other phone too.
- [ ] `#/admin` asks for your authenticator code and will not open with a customer's login.
- [ ] In Supabase *Table Editor*, all three tables show RLS enabled.

## Still to do
- Orders, stickers, streaks and taste still save on the phone.
