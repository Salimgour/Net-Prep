# NET CS JRF TRACKER 2027

A personal **UGC NET & JRF (Computer Science and Applications)** preparation dashboard and daily progress tracker targeting the **June 2027** examination.

Built with Next.js (App Router), TypeScript, Tailwind CSS, Lucide Icons, and Recharts, with full offline-capable persistence via browser `localStorage` and JSON backup export/import.

---

## Key Features

1. **Dashboard (`/`)**
   - Total Jan–Jun 2027 roadmap (181 days) completion, month-wise progress (Jan–Jun), and exam countdown (configurable official June 2027 date)
   - Study streak tracker, total study hours, total PYQs solved, average PYQ accuracy, mock test performance, numerical mastery, and revision completion
   - Daily targets breakdown (Concept 90m, Numerical 60m, PYQ 60m, Revision 30m — 4h total, 20 PYQs/day, 40–50 weekly mock Qs)
   - Interactive weekly study hours chart (Recharts) & subject-wise syllabus progress chart
   - Today's pending tasks with quick checkboxes & upcoming revision alerts
   - Interactive Jan–Jun 2027 preparation calendar

2. **Daily Roadmap (`/roadmap`)**
   - Complete 181-day Computer Science (Paper 2) schedule from **January 1, 2027 to June 30, 2027**
   - Month filters (**January | February | March | April | May | June**), subject, status (`Not Started` / `In Progress` / `Completed`), numerical importance (`High` / `Medium` / `Low`), and search query
   - Switch between **List View** and **Calendar View**
   - Per-day learning objectives, PYQ target, 4 completion checkboxes (Concept, Numerical, PYQ, Revision), 2nd revision tracking, notes field, auto/manual status, and one-click revision scheduling

3. **Subject Progress (`/subjects`)**
   - Cards for all 12 UGC NET CS subjects (DBMS, OS, CN, DSA, Discrete Math, TOC, Compiler Design, COA, Software Engineering, Programming Languages, AI, Computer Graphics)
   - Completed vs remaining topic lists with direct completion toggles and numerical mastery counts

4. **Daily Study Log (`/study-log`)**
   - Log daily concept, numerical, PYQ, and revision minutes plus questions solved & correct answers
   - Real-time calculation of total study time, PYQ accuracy, daily goal completion, weekly totals, and monthly totals
   - Full edit/delete history and 7-day stacked study chart

5. **Numerical Tracker (`/numericals`)**
   - Curated high-weightage numerical topics across all subjects
   - Track status (`Not Started` / `Practicing` / `Strong`), increment question counts (`+1`, `+5`, `+10`), and add custom numerical topics

6. **Mock Tests (`/mock-tests`)**
   - Dedicated May 2027 and June 2027 (3 full CS Paper 2 mocks/week) sections
   - Record marks, attempted, correct/incorrect, manual or auto accuracy, weak subjects, and weak topics
   - Score trend and accuracy trend charts plus weak-subject & weak-topic aggregation with one-click revision scheduling

7. **Revision Manager (`/revision`)**
   - First revision and second revision cycle tracking across roadmap and scheduled topics
   - Revision Analytics highlighting completed topics needing revision and weak topics derived from PYQ accuracy, mock tests, and numerical mastery gaps
   - Spaced-repetition presets (`+1d`, `+3d`, `+7d`, `+15d`, `+30d`) and Overdue/Due Today/Upcoming/Completed buckets

8. **AI Study Coach (`/ai-coach`)**
   - Powered by Google Gemini (`@google/genai`)
   - Analyzes your live 120-day roadmap completion, study logs, PYQ accuracy, numerical mastery gaps, mock test weak topics, and revision queue
   - Produces structured readiness reports, priority weak-area diagnoses, 3–5 day action plans, and one-click revision scheduling plus multi-turn coach chat
   - Supports either `GEMINI_API_KEY` on Vercel / `.env.local` or an optional personal API key stored in browser `localStorage` via Settings

9. **Settings & Data Backup (`/settings`)**
   - Edit daily study target, PYQ target, weekly mock target, prep start date, exam target, and theme (`Light` / `Dark` / `System`)
   - Configure Gemini API key (optional BYOK) and Gemini model (`gemini-2.5-flash`, `gemini-2.5-pro`, `gemini-2.5-flash-lite`, or custom) with live connection test
   - Export and import validated JSON backups (personal API keys are excluded from JSON exports)
   - Two-step confirmed reset of all local data

---

## Project Structure

```text
src/
├── app/                     # Next.js App Router pages & API routes (/api/ai/*)
├── components/
│   ├── ai-coach/            # Gemini AI Progress & Weak-Topic Coach UI
│   ├── dashboard/           # Dashboard, charts, and prep calendar
│   ├── layout/              # Responsive desktop sidebar & mobile navigation
│   ├── mock-tests/          # Mock tests form, charts & weak-topic analytics
│   ├── numericals/          # Numerical practice tracker
│   ├── revision/            # Revision manager
│   ├── roadmap/             # Daily roadmap list & monthly calendar
│   ├── settings/            # Targets, theme, JSON backup & reset
│   ├── study-log/           # Daily study logger & totals
│   ├── subjects/            # 12-subject progress cards
│   └── ui/                  # Shared Card, Badge, Modal, ProgressBar, ChartCard
├── context/
│   └── TrackerContext.tsx   # Central React Context + localStorage sync + theme
├── data/
│   ├── numericals.ts        # Editable high-importance numerical topics
│   ├── roadmap.ts           # Editable Jan–Jun 2027 181-day syllabus data
│   └── subjects.ts          # 12 subject definitions & colors
├── lib/
│   ├── date.ts              # Local calendar date & streak utilities
│   ├── metrics.ts           # Derived syllabus, study, mock, and revision analytics
│   └── storage.ts           # localStorage persistence & JSON backup validation
└── types/
    └── tracker.ts           # TypeScript interfaces
```

---

## Local Development Setup

### Prerequisites
- Node.js `20.9+` (or `22+` / `23+`)
- npm `10+`

### Installation & Run

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Configure Gemini AI Coach server key
cp .env.example .env.local
# Add GEMINI_API_KEY=... from https://aistudio.google.com/apikey
# (Or skip this step and enter your key directly in the app's Settings page)

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build & Lint Check

```bash
npm run lint
npx tsc --noEmit
npm run build
npm run start
```

---

## Editing the Roadmap Data

All 181 daily syllabus topics (January 1 – June 30, 2027) are separated cleanly from UI components in [`src/data/roadmap.ts`](src/data/roadmap.ts), subject metadata lives in [`src/data/subjects.ts`](src/data/subjects.ts), and high-weightage numerical practice topics live in [`src/data/numericals.ts`](src/data/numericals.ts). You can update topics, learning objectives, or numerical importance tags directly in those files without touching any UI code.

---

## Deploying to Vercel

This app requires no database and is ready for Vercel deployment:

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Keep the default **Next.js** framework preset (`npm run build`).
4. *(Optional for AI Coach)* Under **Environment Variables**, add `GEMINI_API_KEY` from Google AI Studio (or configure a personal key directly in Settings after deploying).
5. Click **Deploy**.

Alternatively, deploy directly via the Vercel CLI:

```bash
npm i -g vercel
vercel --prod
```
