# Turning on real accounts

Until you do this the site stays in test mode (everything saved on one phone). About six steps.

1. **Make the project.** Go to supabase.com, sign up, press *New project*.
2. **Make the tables.** In Supabase open *SQL Editor*, paste everything from `supabase/migrations/0001_foundation.sql`, press *Run*.
3. **Turn off email confirmation.** *Authentication → Sign In / Providers → Email*: keep Email on, turn **Confirm email** off. (Customers log in with their number. No SMS provider needed.)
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

## A customer forgot their password
Only after they message you from that same WhatsApp number, run in *SQL Editor* (change the number and the temporary password):
```sql
update auth.users set encrypted_password = extensions.crypt('TEMP-PASSWORD', extensions.gen_salt('bf'))
where email = '265890123456@phone.princesstore.app';
```

## Still to do before launch
- The 5-wrong-tries lock only exists in test mode. Live, you only have Supabase's general rate limits.
- Orders, stickers, winners and posts still save on the phone. Orders move to the database in the next step.
