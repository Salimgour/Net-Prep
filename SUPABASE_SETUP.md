# PrepOrbit SaaS Setup Guide (Supabase + Google OAuth + Vercel)

This guide walks through configuring **Supabase PostgreSQL**, **Row Level Security (RLS)**, **Google OAuth**, **Email/Password Auth**, **Gemini AI Coach**, and **Vercel** deployment for **PrepOrbit** (*Plan Smart. Prepare Deep. Achieve More.*).

---

## 1. Required Environment Variables

| Variable | Visibility | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Your Supabase project URL (`https://<ref>.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public | Supabase publishable key (`sb_publishable_...`) — preferred modern key format |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Legacy Supabase `anon` JWT key (or fallback for publishable key) |
| `GEMINI_API_KEY` | **Server-only** | Google AI Studio key for `/api/ai/coach` (never exposed to browser code) |
| `NEXT_PUBLIC_SITE_URL` | Public | Canonical URL (`http://localhost:3000` locally, `https://<your-domain>.vercel.app` in production) |

> **Security Note:** Do **not** add `SUPABASE_SERVICE_ROLE_KEY` or any `sb_secret_` key to browser code or public environment variables. `src/lib/supabase/env.ts` rejects `sb_secret_` and `service_role` JWTs from public client initialization. All database queries execute using the logged-in user's verified Supabase session and PostgreSQL Row Level Security policies.

---

## 2. Database Schema & Shared Roadmap Template Migrations

1. Open your Supabase Dashboard → **SQL Editor** → **New query**.
2. Run [`supabase/migrations/0001_init_multi_user_saas.sql`](supabase/migrations/0001_init_multi_user_saas.sql) first.
   - Creates the 10 user-isolated tables with `user_id uuid references auth.users(id)`:
     - `profiles`
     - `user_preferences`
     - `user_roadmaps`
     - `user_roadmap_topics`
     - `study_logs`
     - `mock_tests`
     - `revision_records`
     - `numerical_progress`
     - `pyq_progress`
     - `ai_coach_history`
   - Enables **Row Level Security (RLS)** on every table with `SELECT`, `INSERT`, `UPDATE`, and `DELETE` policies verifying `auth.uid() = user_id`.
   - Creates the read-only shared template tables (`default_roadmap_templates`, `default_roadmap_template_topics`).
   - Attaches `public.handle_new_user()` trigger on `auth.users` to auto-create `profiles` and `user_preferences` on Google or Email signup.
3. Next, run [`supabase/migrations/0002_seed_default_roadmap_template.sql`](supabase/migrations/0002_seed_default_roadmap_template.sql).
   - Seeds the shared 181-day **January 1 – June 30, 2027 UGC NET CS (Paper 2) & JRF** default template (`ugc-net-cs-2027-default`).
   - When new users sign up, they can copy this template into their personal account (`user_roadmaps` + `user_roadmap_topics`), reschedule dates, or delete/edit topics without affecting the shared template or other users.
4. Next, run [`supabase/migrations/0003_learning_platform_schema.sql`](supabase/migrations/0003_learning_platform_schema.sql).
   - Creates the modular reusable learning platform schema (`learning_tracks`, `learning_modules`, `learning_lessons`, `learning_problems`, `user_problem_progress`, `user_learning_notes`, `user_learning_sessions`) with strict `auth.uid() = user_id` RLS policies on all personal tables and read-only `SELECT` policies on shared catalog tables.
5. Finally, run [`supabase/migrations/0004_seed_java_dsa_100.sql`](supabase/migrations/0004_seed_java_dsa_100.sql).
   - Seeds the **DSA Practice** (`java-dsa-100`) track with 10 modules, 10 guided Java primers, and 100 unique curated LeetCode/GeeksforGeeks problems.

---

## 3. Supabase Authentication Configuration

### A. URL Configuration (Required for Email Verification, Password Reset & OAuth)
In Supabase Dashboard → **Authentication → URL Configuration**:
- **Site URL**: `https://your-app.vercel.app` (no trailing slash; use `http://localhost:3000` during local testing)
- **Additional Redirect URLs**: add all of these:
  - `http://localhost:3000/auth/callback`
  - `http://localhost:3000/auth/confirm`
  - `https://your-app.vercel.app/auth/callback`
  - `https://your-app.vercel.app/auth/confirm`
  - `https://*.vercel.app/auth/callback` (optional for Vercel preview deployments)

### B. Email & Password Authentication
In Supabase Dashboard → **Authentication → Providers → Email**:
- Enable **Email** provider.
- Keep **Confirm email** enabled for production email verification.
- Email verification links and forgot-password recovery emails route through `/auth/callback` and `/auth/confirm`, redirecting recovery links safely to `/reset-password`.

### C. Google OAuth Setup (Google Cloud Console + Supabase)
1. Go to [Google Cloud Console → APIs & Services → Credentials](https://console.cloud.google.com/apis/credentials).
2. Configure the **OAuth consent screen** (External, app name `PrepOrbit`, scopes `email`, `profile`, `openid`).
3. Create an **OAuth Client ID** (Application type: **Web application**):
   - **Authorized JavaScript origins**:
     - `http://localhost:3000`
     - `https://your-app.vercel.app`
   - **Authorized redirect URIs**:
     - `https://<your-project-ref>.supabase.co/auth/v1/callback` *(exact Supabase Auth callback URL shown in Supabase → Auth → Providers → Google)*
4. Copy the Google **Client ID** and **Client Secret** into Supabase Dashboard → **Authentication → Providers → Google** and toggle **Enable Sign in with Google** ON.

---

## 4. Existing `localStorage` Progress Migration

If you used an earlier single-user `localStorage` version before upgrading to PrepOrbit:
1. Open PrepOrbit in the **same browser** where your existing tracker data is stored under `net_cs_jrf_tracker_2027_v1`.
2. Sign in with your Google or Email/Password account.
3. An **"Existing Local Study Progress Detected"** migration banner automatically appears at the top of the workspace.
4. Click **Import Saved Progress to My Account**:
   - Local records are never deleted from `localStorage`.
   - Duplicate imports are prevented using per-record `client_id` and `topic_key` constraints.
   - If your cloud account already contains records, you are explicitly prompted to choose between **Merge Safely (Keep Existing Cloud Records & Skip Duplicates)** or **Replace Cloud With Local Backup**.

---

## 5. Multi-User Isolation Verification Checklist

1. Register **User A** via **Continue with Google**.
2. Register **User B** via **Email & Password** (in an incognito window or after logging out).
3. Verify both users see independent dashboards and counts.
4. Copy the default roadmap for both users; modify/delete/reschedule topics in User A's `/roadmap`.
5. Refresh User B's `/roadmap` — User B's 181 topics remain untouched.
6. Confirm unauthenticated `GET /api/tracker/bootstrap`, `POST /api/ai/coach`, and `POST /api/tracker/study-logs` return `401 Unauthorized` and unauthenticated page requests redirect to `/login`.
7. Confirm cross-user `DELETE` or `UPDATE` API requests using User B's record UUID while signed in as User A fail (`404` / 0 rows affected via both `.eq("user_id", user.id)` and Supabase PostgreSQL RLS `auth.uid() = user_id`).
