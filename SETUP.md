# Turning on real accounts

Until you do this the site stays in test mode (everything saved on one phone). About six steps.

1. **Make the project.** Go to supabase.com, sign up, press *New project*.
2. **Make the tables.** In Supabase open *SQL Editor*, paste everything from `supabase/migrations/0001_foundation.sql`, press *Run*.
3. **Sign-in.** Run `supabase/migrations/0002_email_google.sql` too. Under *Authentication → URL Configuration* set the Site URL to your site and add it (and `http://localhost:5173/**`) to Redirect URLs. Under *Providers* enable **Google** with a client ID and secret from Google Cloud. For reset emails to reach customers, set up *SMTP*.
   Then run `supabase/migrations/0003_orders.sql` the same way. It adds orders, payments and the private upload folder.
   Then run `supabase/migrations/0004_stickers.sql` (stickers, stock, likes).
   Then run `supabase/migrations/0005_posts.sql` (shared suggestions and reviews).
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
- Stickers, likes, streaks and taste still save on the phone.

## Check orders (after 0003)
- [ ] Order as a guest on your phone. It appears in Admin → Orders on another device.
- [ ] Record a part payment, then the rest. The order turns Paid on the buyer's phone.
- [ ] Send a custom order with a picture and voice note, and open both in Admin.
- [ ] Log out and log in as someone else on the same phone. The first person's orders are gone.
