# PrepOrbit

**Plan Smart. Prepare Deep. Achieve More.**

*A modern personalized competitive exam preparation platform.*

PrepOrbit is your personal space for structured learning, progress tracking and exam readiness — featuring a complete **UGC NET & JRF Computer Science and Applications (Paper 2)** 181-day roadmap (January–June 2027), multi-user **Supabase Authentication + PostgreSQL Row Level Security (RLS)**, daily study analytics, mock test tracking, revision analytics, and a private server-side **Google Gemini AI Coach**.

---

## Key Features

1. **Multi-User Authentication (`/login`, `/signup`, `/forgot-password`, `/reset-password`)**
   - **Google OAuth** via Supabase PKCE callback (`/auth/callback`) with automatic profile & preference provisioning
   - **Email & Password** registration, email verification (`/auth/confirm`), forgot password, password reset, and secure logout (`/api/auth/logout`)
   - Supports both modern Supabase publishable keys (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` / `sb_publishable_*`) and legacy anon JWT keys (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   - Server-enforced route & API protection via Next.js 16 [`src/proxy.ts`](src/proxy.ts) + [`src/app/(protected)/layout.tsx`](src/app/(protected)/layout.tsx) + PostgreSQL RLS policies across all 10 personal tables

2. **Personal Dashboard (`/`)**
   - Independent metrics calculated solely from the authenticated user's database records
   - Jan–Jun 2027 roadmap completion, month-wise progress, exam countdown, study streak, total study hours, PYQs solved & accuracy, numerical mastery, and mock test analytics
   - Weekly study hours chart, 12-subject progress chart, Today's pending tasks, and interactive preparation calendar

3. **Customizable Personal Study Roadmap (`/roadmap`)**
   - Shared read-only default **181-day CS Paper 2 Jan–Jun 2027** template (`default_roadmap_templates`)
   - On signup (or anytime), copy the default template into your private account (`user_roadmaps` + `user_roadmap_topics`) or create custom roadmaps
   - Add custom topics, edit/reschedule dates, delete topics, filter by month (`Jan`–`Jun` or custom months), subject, status, and numerical importance without affecting the shared template or other users

4. **Custom Schedule & Settings (`/settings`)**
   - Configure daily study hours & minute breakdowns (Concept, Numerical, PYQ, Revision), daily PYQ target, weekly mock target, prep start date, and June 2027 official exam date
   - Customize weekly **Study Days vs Rest Days** and **12-Subject Priorities** (`High` / `Medium` / `Low`)
   - Export/import JSON backups (`PrepOrbit` and legacy `NET CS JRF TRACKER 2027` backups both supported) and safe cloud account reset

5. **Safe `localStorage` → Cloud Migration**
   - Detects existing single-user browser progress (`net_cs_jrf_tracker_2027_v1`) on sign-in without deleting local data
   - Prevents duplicate imports via `client_id` / `topic_key` deduplication and asks confirmation (**Merge Safely** vs **Overwrite**) whenever cloud records already exist

6. **Server-Side Gemini AI Study Coach (`/ai-coach`)**
   - Uses strictly server-side `GEMINI_API_KEY` (never exposed in frontend code)
   - Reads only the authenticated user's Supabase data on the server and saves coaching reports & chat history in `ai_coach_history`

7. **Subject Progress, Study Logs, Numericals, Mock Tests & Revisions**
   - Preserves all core CS Paper 2 trackers: 12-subject progress (`/subjects`), daily study logs (`/study-log`), numerical mastery (`/numericals`), May & June mock tests (`/mock-tests`), and 1st/2nd revision analytics (`/revision`)

---

## Project Structure

```text
src/
├── proxy.ts                         # Next.js 16 server-side route & API session guard
├── app/
│   ├── (auth)/                      # Public auth pages (/login, /signup, /forgot-password, /reset-password)
│   ├── (protected)/                 # Server-guarded workspace layout + all app pages
│   ├── auth/callback & auth/confirm # OAuth PKCE & email OTP verification handlers
│   └── api/                         # Authenticated route handlers (/api/tracker/*, /api/ai/*, /api/auth/logout)
├── components/                      # PrepOrbit UI views, branding logo, diagnostics, onboarding & auth forms
├── context/TrackerContext.tsx       # Authenticated state, optimistic UI + cloud API sync
├── data/                            # Static CS subject definitions, numerical topics, Jan–Jun 2027 defaults
├── lib/
│   ├── supabase/                    # env, browser/server clients, DAL, proxy helper & safe migration logic
│   ├── metrics.ts & ai-context.ts   # Per-user derived analytics parameterized by user's roadmap topics
│   └── storage.ts                   # Sanitizers, JSON backup & localStorage legacy detector
└── types/                           # TypeScript domain & AI coach interfaces
supabase/migrations/
├── 0001_init_multi_user_saas.sql    # 10 personal tables + RLS policies + shared template + signup trigger
└── 0002_seed_default_roadmap_template.sql  # 181-day default UGC NET CS Paper 2 Jan–Jun 2027 seed
```

---

## Local Development Setup

### Prerequisites
- Node.js `20.9+` (or `22+` / `23+`)
- npm `10+`
- A Supabase project ([supabase.com](https://supabase.com))

### Installation & Run

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env.local
# Fill in NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY),
# NEXT_PUBLIC_SITE_URL=http://localhost:3000, and server-side GEMINI_API_KEY

# 3. Apply Supabase SQL migrations (see SUPABASE_SETUP.md)
# Run supabase/migrations/0001_init_multi_user_saas.sql
# Run supabase/migrations/0002_seed_default_roadmap_template.sql

# 4. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. Unauthenticated visits redirect to `/login`.

### Full Documentation & Verification

See [`SUPABASE_SETUP.md`](SUPABASE_SETUP.md) for complete SQL migration steps, Google Cloud + Supabase OAuth setup, Email/Password redirect URLs, and multi-user isolation checks.

---

## Deploying to Vercel

1. Push this repository to GitHub.
2. Import the repository at [vercel.com/new](https://vercel.com/new) with the default **Next.js** preset.
3. Add the environment variables in Vercel Project Settings → **Environment Variables**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   - `NEXT_PUBLIC_SITE_URL` (`https://<your-project>.vercel.app`)
   - `GEMINI_API_KEY`
4. Add `https://<your-project>.vercel.app/auth/callback` and `https://<your-project>.vercel.app/auth/confirm` to Supabase **Authentication → URL Configuration → Additional Redirect URLs**.
5. Click **Deploy**.
