-- ============================================================================
-- PrepOrbit Reusable Learning Platform Schema & Row Level Security (RLS)
-- ============================================================================
-- Supports modular subject tracks (Java DSA Practice, Python, SQL, Aptitude,
-- Web Development, etc.) alongside existing UGC NET CS JRF tables without
-- duplicating shared curriculum content per user.
--
-- Creation order guarantees:
--   Phase 1: Updated-at trigger helper function
--   Phase 2: Shared catalog tables + User-isolated personal tables (strict FK order)
--   Phase 3: Performance indexes
--   Phase 4: Enable RLS & policies on all 7 tables (idempotent)
--   Phase 5: Triggers
--   Phase 6: Authenticated role grants
-- ============================================================================

-- ----------------------------------------------------------------------------
-- PHASE 1: HELPER FUNCTIONS
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- PHASE 2: CREATE TABLES IN STRICT FK DEPENDENCY ORDER
-- ----------------------------------------------------------------------------

-- 1. LEARNING TRACKS (Shared read-only catalog of tracks, e.g. 'java-dsa-100')
create table if not exists public.learning_tracks (
  id text primary key,
  slug text not null unique,
  title text not null,
  subtitle text not null default '',
  description text not null default '',
  primary_language text not null default 'Java',
  weekly_target_count int not null default 7 check (weekly_target_count >= 1),
  icon_name text not null default 'Code2',
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 2. LEARNING MODULES (Shared topic modules per track)
create table if not exists public.learning_modules (
  id text primary key,
  track_id text not null references public.learning_tracks(id) on delete cascade,
  slug text not null,
  title text not null,
  description text not null default '',
  prerequisites text[] not null default '{}'::text[],
  learn_first_bullets text[] not null default '{}'::text[],
  estimated_hours numeric(5, 1) not null default 5.0,
  sort_order int not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  unique (track_id, slug)
);

-- 3. LEARNING LESSONS (Guided concept primers before solving problems)
create table if not exists public.learning_lessons (
  id text primary key,
  track_id text not null references public.learning_tracks(id) on delete cascade,
  module_id text not null references public.learning_modules(id) on delete cascade,
  slug text not null,
  title text not null,
  summary text not null default '',
  key_concepts text[] not null default '{}'::text[],
  prerequisites text[] not null default '{}'::text[],
  code_example text not null default '',
  language text not null default 'Java',
  sort_order int not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  unique (module_id, slug)
);

-- 4. LEARNING PROBLEMS (Shared reusable problems with hints & reference code)
create table if not exists public.learning_problems (
  id text primary key,
  track_id text not null references public.learning_tracks(id) on delete cascade,
  module_id text not null references public.learning_modules(id) on delete cascade,
  lesson_id text references public.learning_lessons(id) on delete set null,
  slug text not null,
  title text not null,
  topic text not null,
  subtopic text not null default '',
  difficulty text not null check (difficulty in ('Beginner', 'Easy', 'Medium')),
  summary text not null,
  external_platform text not null check (external_platform in ('LeetCode', 'GeeksforGeeks')),
  external_url text not null,
  language text not null default 'Java',
  learning_objective text not null default '',
  prerequisites text[] not null default '{}'::text[],
  hints text[] not null default '{}'::text[],
  approach_explanation text not null default '',
  time_complexity text not null default '',
  space_complexity text not null default '',
  reference_solution text not null default '',
  common_mistakes text[] not null default '{}'::text[],
  related_concepts text[] not null default '{}'::text[],
  sequence_order int not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  unique (track_id, slug)
);

-- 5. USER PROBLEM PROGRESS (Strict per-user isolation via auth.users.id)
create table if not exists public.user_problem_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  track_id text not null references public.learning_tracks(id) on delete cascade,
  problem_id text not null references public.learning_problems(id) on delete cascade,
  status text not null default 'Not Started'
    check (status in ('Not Started', 'Attempted', 'Solved', 'Needs Revision')),
  attempt_count int not null default 0 check (attempt_count >= 0),
  time_spent_minutes int not null default 0 check (time_spent_minutes >= 0),
  last_attempted_date date,
  is_favorite boolean not null default false,
  hints_used boolean not null default false,
  hints_revealed_count int not null default 0 check (hints_revealed_count >= 0 and hints_revealed_count <= 3),
  revision_date date,
  solved_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, problem_id)
);

-- 6. USER LEARNING NOTES (Personal markdown/approach notes & scratchpad per problem)
create table if not exists public.user_learning_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  track_id text not null references public.learning_tracks(id) on delete cascade,
  problem_id text not null references public.learning_problems(id) on delete cascade,
  module_id text references public.learning_modules(id) on delete set null,
  note_text text not null default '',
  code_snippet text not null default '',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, problem_id)
);

-- 7. USER LEARNING SESSIONS (Practice session logs for weekly activity & streak metrics)
create table if not exists public.user_learning_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  track_id text not null references public.learning_tracks(id) on delete cascade,
  module_id text references public.learning_modules(id) on delete set null,
  problem_id text references public.learning_problems(id) on delete set null,
  session_date date not null default current_date,
  duration_minutes int not null default 0 check (duration_minutes >= 0),
  problems_attempted int not null default 0 check (problems_attempted >= 0),
  problems_solved int not null default 0 check (problems_solved >= 0),
  action_type text not null default 'practice'
    check (action_type in ('practice', 'revision', 'lesson', 'attempt')),
  notes text not null default '',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- ----------------------------------------------------------------------------
-- PHASE 3: INDEXES
-- ----------------------------------------------------------------------------
create index if not exists idx_learning_modules_track_order
  on public.learning_modules(track_id, sort_order);

create index if not exists idx_learning_lessons_track_module
  on public.learning_lessons(track_id, module_id, sort_order);

create index if not exists idx_learning_problems_track_seq
  on public.learning_problems(track_id, sequence_order);

create index if not exists idx_user_problem_progress_user_track
  on public.user_problem_progress(user_id, track_id);

create index if not exists idx_user_learning_notes_user_track
  on public.user_learning_notes(user_id, track_id);

create index if not exists idx_user_learning_sessions_user_date
  on public.user_learning_sessions(user_id, track_id, session_date desc);

-- ----------------------------------------------------------------------------
-- PHASE 4: ENABLE ROW LEVEL SECURITY & POLICIES
-- ----------------------------------------------------------------------------

-- Shared Read-Only Catalog RLS (Authenticated users can SELECT only)
alter table public.learning_tracks enable row level security;
drop policy if exists "learning_tracks_select_authenticated" on public.learning_tracks;
create policy "learning_tracks_select_authenticated"
  on public.learning_tracks for select
  to authenticated
  using (true);

alter table public.learning_modules enable row level security;
drop policy if exists "learning_modules_select_authenticated" on public.learning_modules;
create policy "learning_modules_select_authenticated"
  on public.learning_modules for select
  to authenticated
  using (true);

alter table public.learning_lessons enable row level security;
drop policy if exists "learning_lessons_select_authenticated" on public.learning_lessons;
create policy "learning_lessons_select_authenticated"
  on public.learning_lessons for select
  to authenticated
  using (true);

alter table public.learning_problems enable row level security;
drop policy if exists "learning_problems_select_authenticated" on public.learning_problems;
create policy "learning_problems_select_authenticated"
  on public.learning_problems for select
  to authenticated
  using (true);

-- User Problem Progress RLS
alter table public.user_problem_progress enable row level security;

drop policy if exists "user_problem_progress_select_own" on public.user_problem_progress;
create policy "user_problem_progress_select_own"
  on public.user_problem_progress for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "user_problem_progress_insert_own" on public.user_problem_progress;
create policy "user_problem_progress_insert_own"
  on public.user_problem_progress for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "user_problem_progress_update_own" on public.user_problem_progress;
create policy "user_problem_progress_update_own"
  on public.user_problem_progress for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "user_problem_progress_delete_own" on public.user_problem_progress;
create policy "user_problem_progress_delete_own"
  on public.user_problem_progress for delete
  to authenticated
  using (auth.uid() = user_id);

-- User Learning Notes RLS
alter table public.user_learning_notes enable row level security;

drop policy if exists "user_learning_notes_select_own" on public.user_learning_notes;
create policy "user_learning_notes_select_own"
  on public.user_learning_notes for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "user_learning_notes_insert_own" on public.user_learning_notes;
create policy "user_learning_notes_insert_own"
  on public.user_learning_notes for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "user_learning_notes_update_own" on public.user_learning_notes;
create policy "user_learning_notes_update_own"
  on public.user_learning_notes for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "user_learning_notes_delete_own" on public.user_learning_notes;
create policy "user_learning_notes_delete_own"
  on public.user_learning_notes for delete
  to authenticated
  using (auth.uid() = user_id);

-- User Learning Sessions RLS
alter table public.user_learning_sessions enable row level security;

drop policy if exists "user_learning_sessions_select_own" on public.user_learning_sessions;
create policy "user_learning_sessions_select_own"
  on public.user_learning_sessions for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "user_learning_sessions_insert_own" on public.user_learning_sessions;
create policy "user_learning_sessions_insert_own"
  on public.user_learning_sessions for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "user_learning_sessions_update_own" on public.user_learning_sessions;
create policy "user_learning_sessions_update_own"
  on public.user_learning_sessions for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "user_learning_sessions_delete_own" on public.user_learning_sessions;
create policy "user_learning_sessions_delete_own"
  on public.user_learning_sessions for delete
  to authenticated
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- PHASE 5: TRIGGERS
-- ----------------------------------------------------------------------------
drop trigger if exists set_learning_tracks_updated_at on public.learning_tracks;
create trigger set_learning_tracks_updated_at
  before update on public.learning_tracks
  for each row execute function public.set_updated_at();

drop trigger if exists set_user_problem_progress_updated_at on public.user_problem_progress;
create trigger set_user_problem_progress_updated_at
  before update on public.user_problem_progress
  for each row execute function public.set_updated_at();

drop trigger if exists set_user_learning_notes_updated_at on public.user_learning_notes;
create trigger set_user_learning_notes_updated_at
  before update on public.user_learning_notes
  for each row execute function public.set_updated_at();

drop trigger if exists set_user_learning_sessions_updated_at on public.user_learning_sessions;
create trigger set_user_learning_sessions_updated_at
  before update on public.user_learning_sessions
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- PHASE 6: GRANTS TO AUTHENTICATED USERS
-- ----------------------------------------------------------------------------
grant select on
  public.learning_tracks,
  public.learning_modules,
  public.learning_lessons,
  public.learning_problems
to authenticated;

grant select, insert, update, delete on
  public.user_problem_progress,
  public.user_learning_notes,
  public.user_learning_sessions
to authenticated;
