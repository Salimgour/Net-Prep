-- ============================================================================
-- NET CS JRF TRACKER 2027 - Multi-User SaaS Schema & Row Level Security (RLS)
-- ============================================================================
-- Creation order guarantees:
--   Phase 1: Helper functions
--   Phase 2: All tables (strict FK dependency order; gen_random_uuid() core fn)
--   Phase 3: All indexes (only after all tables exist)
--   Phase 4: Enable RLS & create policies on every table (idempotent)
--   Phase 5: Triggers & auth.users signup hook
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
-- PHASE 2: CREATE ALL TABLES FIRST (Strict FK & Dependency Order)
-- ----------------------------------------------------------------------------

-- 1. PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  user_id uuid not null unique references auth.users(id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  target_exam text not null default 'UGC NET CS (Paper 2) & JRF - June 2027',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 2. USER PREFERENCES & CUSTOM SCHEDULE
create table if not exists public.user_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  daily_study_target_minutes int not null default 240
    check (daily_study_target_minutes >= 15 and daily_study_target_minutes <= 960),
  concept_target_minutes int not null default 90 check (concept_target_minutes >= 0),
  numerical_target_minutes int not null default 60 check (numerical_target_minutes >= 0),
  pyq_target_minutes int not null default 60 check (pyq_target_minutes >= 0),
  revision_target_minutes int not null default 30 check (revision_target_minutes >= 0),
  daily_pyq_target int not null default 20 check (daily_pyq_target >= 1),
  weekly_mock_question_target int not null default 45 check (weekly_mock_question_target >= 10),
  prep_start_date date not null default date '2027-01-01',
  exam_target_label text not null default 'UGC NET CS (Paper 2) & JRF - June 2027',
  exam_target_date date,
  theme text not null default 'system' check (theme in ('light', 'dark', 'system')),
  gemini_model text not null default 'gemini-2.5-flash',
  subject_priorities jsonb not null default '{}'::jsonb,
  study_days text[] not null default array['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']::text[],
  rest_days text[] not null default array['Sun']::text[],
  migrated_from_local_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- SHARED DEFAULT ROADMAP TEMPLATES (Read-only for authenticated users)
create table if not exists public.default_roadmap_templates (
  id text primary key,
  slug text not null unique,
  title text not null,
  description text not null default '',
  exam_target text not null default 'UGC NET CS (Paper 2) & JRF - June 2027',
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.default_roadmap_template_topics (
  id uuid primary key default gen_random_uuid(),
  template_id text not null references public.default_roadmap_templates(id) on delete cascade,
  topic_key text not null,
  scheduled_date date not null,
  month_key text not null,
  subject_label text not null,
  primary_subject text,
  subjects_covered text[] not null default '{}'::text[],
  topic text not null,
  learning_objectives text[] not null default '{}'::text[],
  numerical_importance text not null check (numerical_importance in ('High', 'Medium', 'Low')),
  pyq_target int,
  is_mock_or_revision_day boolean not null default false,
  sort_order int not null default 0,
  unique (template_id, topic_key)
);

-- 3. USER ROADMAPS (Personal copies or custom user roadmaps)
create table if not exists public.user_roadmaps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text not null default '',
  source_template_id text references public.default_roadmap_templates(id) on delete set null,
  is_active boolean not null default true,
  start_date date not null default date '2027-01-01',
  end_date date not null default date '2027-06-30',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 4. USER ROADMAP TOPICS (Isolated per user & roadmap)
create table if not exists public.user_roadmap_topics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  roadmap_id uuid not null references public.user_roadmaps(id) on delete cascade,
  topic_key text not null,
  scheduled_date date not null,
  month_key text not null,
  subject_label text not null,
  primary_subject text,
  subjects_covered text[] not null default '{}'::text[],
  topic text not null,
  learning_objectives text[] not null default '{}'::text[],
  numerical_importance text not null default 'Medium' check (numerical_importance in ('High', 'Medium', 'Low')),
  pyq_target int,
  is_mock_or_revision_day boolean not null default false,
  concept_done boolean not null default false,
  numerical_done boolean not null default false,
  pyq_done boolean not null default false,
  revision_done boolean not null default false,
  second_revision_done boolean not null default false,
  notes text not null default '',
  manual_status text check (manual_status in ('Not Started', 'In Progress', 'Completed')),
  sort_order int not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (roadmap_id, topic_key)
);

-- 5. STUDY LOGS
create table if not exists public.study_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id text,
  study_date date not null,
  concept_minutes int not null default 0 check (concept_minutes >= 0),
  numerical_minutes int not null default 0 check (numerical_minutes >= 0),
  pyq_minutes int not null default 0 check (pyq_minutes >= 0),
  revision_minutes int not null default 0 check (revision_minutes >= 0),
  questions_solved int not null default 0 check (questions_solved >= 0),
  correct_answers int not null default 0 check (correct_answers >= 0),
  notes text not null default '',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint study_logs_correct_lte_solved check (correct_answers <= questions_solved),
  unique (user_id, client_id)
);

-- 6. MOCK TESTS
create table if not exists public.mock_tests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id text,
  test_name text not null,
  test_date date not null,
  paper_or_subject text not null,
  marks_obtained numeric not null check (marks_obtained >= 0),
  total_marks numeric not null check (total_marks > 0),
  questions_attempted int not null default 0 check (questions_attempted >= 0),
  correct_answers int not null default 0 check (correct_answers >= 0),
  incorrect_answers int not null default 0 check (incorrect_answers >= 0),
  manual_accuracy numeric check (manual_accuracy is null or (manual_accuracy >= 0 and manual_accuracy <= 100)),
  weak_subjects text[] not null default '{}'::text[],
  weak_topics text[] not null default '{}'::text[],
  notes text not null default '',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint mock_tests_marks_lte_total check (marks_obtained <= total_marks),
  constraint mock_tests_answers_lte_attempted check (correct_answers + incorrect_answers <= questions_attempted),
  unique (user_id, client_id)
);

-- 7. REVISION RECORDS
create table if not exists public.revision_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id text,
  topic text not null,
  subject text not null default 'Mixed / General',
  roadmap_topic_key text,
  scheduled_date date not null,
  priority text not null default 'Medium' check (priority in ('High', 'Medium', 'Low')),
  revision_cycle int not null default 1 check (revision_cycle in (1, 2)),
  completed boolean not null default false,
  completed_at date,
  notes text not null default '',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, client_id)
);

-- 8. NUMERICAL PROGRESS
create table if not exists public.numerical_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  topic_key text not null,
  subject text not null,
  topic_name text not null,
  focus_areas text not null default '',
  linked_roadmap_keys text[] not null default '{}'::text[],
  is_custom boolean not null default false,
  status text not null default 'Not Started' check (status in ('Not Started', 'Practicing', 'Strong')),
  questions_practiced int not null default 0 check (questions_practiced >= 0),
  last_practiced_date date,
  notes text not null default '',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, topic_key)
);

-- 9. PYQ PROGRESS
create table if not exists public.pyq_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  roadmap_topic_id uuid references public.user_roadmap_topics(id) on delete set null,
  topic_key text not null,
  subject text not null,
  target_questions int not null default 20 check (target_questions >= 0),
  solved_questions int not null default 0 check (solved_questions >= 0),
  correct_questions int not null default 0 check (correct_questions >= 0),
  completed boolean not null default false,
  last_practiced_date date,
  notes text not null default '',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, topic_key)
);

-- 10. AI COACH HISTORY
create table if not exists public.ai_coach_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  entry_type text not null check (entry_type in ('analysis', 'chat_user', 'chat_model')),
  model_used text,
  prompt_text text,
  response_text text,
  analysis_json jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- ----------------------------------------------------------------------------
-- PHASE 3: INDEXES (Executed only after all tables exist)
-- ----------------------------------------------------------------------------
create index if not exists idx_user_roadmaps_user_id
  on public.user_roadmaps(user_id);

create index if not exists idx_user_roadmap_topics_user_roadmap
  on public.user_roadmap_topics(user_id, roadmap_id, scheduled_date);

create index if not exists idx_study_logs_user_date
  on public.study_logs(user_id, study_date desc);

create index if not exists idx_mock_tests_user_date
  on public.mock_tests(user_id, test_date desc);

create index if not exists idx_revision_records_user_date
  on public.revision_records(user_id, scheduled_date);

create index if not exists idx_numerical_progress_user_id
  on public.numerical_progress(user_id);

create index if not exists idx_pyq_progress_user_id
  on public.pyq_progress(user_id);

create index if not exists idx_ai_coach_history_user_created
  on public.ai_coach_history(user_id, created_at desc);

-- ----------------------------------------------------------------------------
-- PHASE 4: ENABLE ROW LEVEL SECURITY & POLICIES (Idempotent & Safe Order)
-- ----------------------------------------------------------------------------

-- 1. profiles RLS
alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = user_id and auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "profiles_delete_own" on public.profiles;
create policy "profiles_delete_own"
  on public.profiles for delete
  to authenticated
  using (auth.uid() = user_id);

-- 2. user_preferences RLS
alter table public.user_preferences enable row level security;

drop policy if exists "user_preferences_select_own" on public.user_preferences;
create policy "user_preferences_select_own"
  on public.user_preferences for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "user_preferences_insert_own" on public.user_preferences;
create policy "user_preferences_insert_own"
  on public.user_preferences for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "user_preferences_update_own" on public.user_preferences;
create policy "user_preferences_update_own"
  on public.user_preferences for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "user_preferences_delete_own" on public.user_preferences;
create policy "user_preferences_delete_own"
  on public.user_preferences for delete
  to authenticated
  using (auth.uid() = user_id);

-- Shared default roadmap template read-only RLS
alter table public.default_roadmap_templates enable row level security;
alter table public.default_roadmap_template_topics enable row level security;

drop policy if exists "default_templates_read_authenticated" on public.default_roadmap_templates;
create policy "default_templates_read_authenticated"
  on public.default_roadmap_templates for select
  to authenticated
  using (true);

drop policy if exists "default_template_topics_read_authenticated" on public.default_roadmap_template_topics;
create policy "default_template_topics_read_authenticated"
  on public.default_roadmap_template_topics for select
  to authenticated
  using (true);

-- 3. user_roadmaps RLS
alter table public.user_roadmaps enable row level security;

drop policy if exists "user_roadmaps_select_own" on public.user_roadmaps;
create policy "user_roadmaps_select_own"
  on public.user_roadmaps for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "user_roadmaps_insert_own" on public.user_roadmaps;
create policy "user_roadmaps_insert_own"
  on public.user_roadmaps for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "user_roadmaps_update_own" on public.user_roadmaps;
create policy "user_roadmaps_update_own"
  on public.user_roadmaps for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "user_roadmaps_delete_own" on public.user_roadmaps;
create policy "user_roadmaps_delete_own"
  on public.user_roadmaps for delete
  to authenticated
  using (auth.uid() = user_id);

-- 4. user_roadmap_topics RLS
alter table public.user_roadmap_topics enable row level security;

drop policy if exists "user_roadmap_topics_select_own" on public.user_roadmap_topics;
create policy "user_roadmap_topics_select_own"
  on public.user_roadmap_topics for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "user_roadmap_topics_insert_own" on public.user_roadmap_topics;
create policy "user_roadmap_topics_insert_own"
  on public.user_roadmap_topics for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.user_roadmaps r
      where r.id = roadmap_id and r.user_id = auth.uid()
    )
  );

drop policy if exists "user_roadmap_topics_update_own" on public.user_roadmap_topics;
create policy "user_roadmap_topics_update_own"
  on public.user_roadmap_topics for update
  to authenticated
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.user_roadmaps r
      where r.id = roadmap_id and r.user_id = auth.uid()
    )
  );

drop policy if exists "user_roadmap_topics_delete_own" on public.user_roadmap_topics;
create policy "user_roadmap_topics_delete_own"
  on public.user_roadmap_topics for delete
  to authenticated
  using (auth.uid() = user_id);

-- 5. study_logs RLS
alter table public.study_logs enable row level security;

drop policy if exists "study_logs_select_own" on public.study_logs;
create policy "study_logs_select_own"
  on public.study_logs for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "study_logs_insert_own" on public.study_logs;
create policy "study_logs_insert_own"
  on public.study_logs for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "study_logs_update_own" on public.study_logs;
create policy "study_logs_update_own"
  on public.study_logs for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "study_logs_delete_own" on public.study_logs;
create policy "study_logs_delete_own"
  on public.study_logs for delete
  to authenticated
  using (auth.uid() = user_id);

-- 6. mock_tests RLS
alter table public.mock_tests enable row level security;

drop policy if exists "mock_tests_select_own" on public.mock_tests;
create policy "mock_tests_select_own"
  on public.mock_tests for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "mock_tests_insert_own" on public.mock_tests;
create policy "mock_tests_insert_own"
  on public.mock_tests for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "mock_tests_update_own" on public.mock_tests;
create policy "mock_tests_update_own"
  on public.mock_tests for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "mock_tests_delete_own" on public.mock_tests;
create policy "mock_tests_delete_own"
  on public.mock_tests for delete
  to authenticated
  using (auth.uid() = user_id);

-- 7. revision_records RLS
alter table public.revision_records enable row level security;

drop policy if exists "revision_records_select_own" on public.revision_records;
create policy "revision_records_select_own"
  on public.revision_records for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "revision_records_insert_own" on public.revision_records;
create policy "revision_records_insert_own"
  on public.revision_records for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "revision_records_update_own" on public.revision_records;
create policy "revision_records_update_own"
  on public.revision_records for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "revision_records_delete_own" on public.revision_records;
create policy "revision_records_delete_own"
  on public.revision_records for delete
  to authenticated
  using (auth.uid() = user_id);

-- 8. numerical_progress RLS
alter table public.numerical_progress enable row level security;

drop policy if exists "numerical_progress_select_own" on public.numerical_progress;
create policy "numerical_progress_select_own"
  on public.numerical_progress for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "numerical_progress_insert_own" on public.numerical_progress;
create policy "numerical_progress_insert_own"
  on public.numerical_progress for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "numerical_progress_update_own" on public.numerical_progress;
create policy "numerical_progress_update_own"
  on public.numerical_progress for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "numerical_progress_delete_own" on public.numerical_progress;
create policy "numerical_progress_delete_own"
  on public.numerical_progress for delete
  to authenticated
  using (auth.uid() = user_id);

-- 9. pyq_progress RLS
alter table public.pyq_progress enable row level security;

drop policy if exists "pyq_progress_select_own" on public.pyq_progress;
create policy "pyq_progress_select_own"
  on public.pyq_progress for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "pyq_progress_insert_own" on public.pyq_progress;
create policy "pyq_progress_insert_own"
  on public.pyq_progress for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "pyq_progress_update_own" on public.pyq_progress;
create policy "pyq_progress_update_own"
  on public.pyq_progress for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "pyq_progress_delete_own" on public.pyq_progress;
create policy "pyq_progress_delete_own"
  on public.pyq_progress for delete
  to authenticated
  using (auth.uid() = user_id);

-- 10. ai_coach_history RLS
alter table public.ai_coach_history enable row level security;

drop policy if exists "ai_coach_history_select_own" on public.ai_coach_history;
create policy "ai_coach_history_select_own"
  on public.ai_coach_history for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "ai_coach_history_insert_own" on public.ai_coach_history;
create policy "ai_coach_history_insert_own"
  on public.ai_coach_history for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "ai_coach_history_update_own" on public.ai_coach_history;
create policy "ai_coach_history_update_own"
  on public.ai_coach_history for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "ai_coach_history_delete_own" on public.ai_coach_history;
create policy "ai_coach_history_delete_own"
  on public.ai_coach_history for delete
  to authenticated
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- PHASE 5: TRIGGERS & SIGNUP AUTO-PROVISIONING
-- ----------------------------------------------------------------------------
drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists set_user_preferences_updated_at on public.user_preferences;
create trigger set_user_preferences_updated_at
  before update on public.user_preferences
  for each row execute function public.set_updated_at();

drop trigger if exists set_user_roadmaps_updated_at on public.user_roadmaps;
create trigger set_user_roadmaps_updated_at
  before update on public.user_roadmaps
  for each row execute function public.set_updated_at();

drop trigger if exists set_user_roadmap_topics_updated_at on public.user_roadmap_topics;
create trigger set_user_roadmap_topics_updated_at
  before update on public.user_roadmap_topics
  for each row execute function public.set_updated_at();

drop trigger if exists set_study_logs_updated_at on public.study_logs;
create trigger set_study_logs_updated_at
  before update on public.study_logs
  for each row execute function public.set_updated_at();

drop trigger if exists set_mock_tests_updated_at on public.mock_tests;
create trigger set_mock_tests_updated_at
  before update on public.mock_tests
  for each row execute function public.set_updated_at();

drop trigger if exists set_revision_records_updated_at on public.revision_records;
create trigger set_revision_records_updated_at
  before update on public.revision_records
  for each row execute function public.set_updated_at();

drop trigger if exists set_numerical_progress_updated_at on public.numerical_progress;
create trigger set_numerical_progress_updated_at
  before update on public.numerical_progress
  for each row execute function public.set_updated_at();

drop trigger if exists set_pyq_progress_updated_at on public.pyq_progress;
create trigger set_pyq_progress_updated_at
  before update on public.pyq_progress
  for each row execute function public.set_updated_at();

drop trigger if exists set_ai_coach_history_updated_at on public.ai_coach_history;
create trigger set_ai_coach_history_updated_at
  before update on public.ai_coach_history
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, user_id, email, full_name, avatar_url)
  values (
    new.id,
    new.id,
    new.email,
    coalesce(
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name',
      split_part(coalesce(new.email, ''), '@', 1)
    ),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do update set
    email = coalesce(excluded.email, public.profiles.email),
    full_name = coalesce(nullif(excluded.full_name, ''), public.profiles.full_name),
    avatar_url = coalesce(excluded.avatar_url, public.profiles.avatar_url);

  insert into public.user_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- PHASE 6: ROLE GRANTS FOR AUTHENTICATED USERS (RLS enforces user isolation)
-- ----------------------------------------------------------------------------
grant usage on schema public to authenticated;

grant select on
  public.default_roadmap_templates,
  public.default_roadmap_template_topics
to authenticated;

grant select, insert, update, delete on
  public.profiles,
  public.user_preferences,
  public.user_roadmaps,
  public.user_roadmap_topics,
  public.study_logs,
  public.mock_tests,
  public.revision_records,
  public.numerical_progress,
  public.pyq_progress,
  public.ai_coach_history
to authenticated;
