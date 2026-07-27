# Security Platform — Setup Guide

Covers all 4 modules: auth (signup/OTP/policy), admin/owner controls,
portfolio, and the live threat intel dashboard.

## 1. Create your Supabase project
- [supabase.com](https://supabase.com) → New Project (free tier is enough to start)
- **Settings → API** → copy your **Project URL** and **anon public key**
- Paste both into `js/config.js`

## 2. Run the database schema
- Supabase dashboard → **SQL Editor** → paste the contents of `supabase/schema.sql` → Run
- This creates: `profiles` (role/status/policy acceptance), `activity_log`
  (owner-only, append-only), the auto-profile-creation trigger, and all
  Row Level Security policies

## 3. Make yourself the owner
Sign up once through `login.html` on your site, then in the SQL Editor:
```sql
update public.profiles set role = 'admin' where email = 'you@example.com';
```
Now only that account can see `admin.html` and read the activity log —
this is enforced by RLS at the database level, not just hidden in the UI.

## 4. Turn on email OTP login
- **Authentication → Providers → Email** → make sure "Email OTP" / magic
  link is enabled (it is by default)
- **Authentication → Email Templates → Magic Link** → this is the template
  Supabase uses to send the 6-digit login code. Customize the wording if
  you like.

## 5. Set up the welcome email (optional but requested)
- Create a free account at [resend.com](https://resend.com), get an API key
- Install the Supabase CLI, then:
  ```
  supabase functions deploy send-welcome-email
  supabase secrets set RESEND_API_KEY=your_key_here
  ```
- In the Supabase dashboard: **Database → Webhooks → Create a new webhook**
  - Table: `auth.users`, Event: `INSERT`
  - Type: HTTP Request → point it at your deployed function's URL
- Now every new signup triggers a real welcome email automatically

## 6. Push to GitHub and deploy
- Create a new GitHub repo, push this whole folder to it
- **Settings → Pages → Build and deployment → Source: GitHub Actions**
- The included `.github/workflows/deploy.yml` will auto-deploy the site
  on every push to `main` — no manual steps after that

## What's already enforced at the database level (not just the UI)
- A normal user **cannot** read another user's profile, or anyone's
  activity log entries — Postgres rejects the query outright via RLS,
  even if someone edits the frontend JavaScript
- Only a `role = 'admin'` row can update another user's `status` (i.e.
  deauthorize them) — again enforced by RLS, not client-side trust
- The activity log has no update/delete policy at all, so entries can't
  be altered or erased by anyone through the app, including the owner

## What's next (not built in this pass)
- **Live network simulation lab** — the biggest remaining piece; plan is
  a browser-based CLI simulator for router/switch commands with guided
  labs (a simplified teaching tool, not a full packet-level network stack)
- **AI chatbot** — call the Anthropic API from a Supabase Edge Function
  (never expose an API key in frontend code) so it can answer questions
  during labs and explain threat intel entries
