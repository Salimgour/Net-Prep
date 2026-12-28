import type { SupabaseClient, User } from "@supabase/supabase-js";
import { getTrackBundleBySlugOrId } from "@/data/tracks/registry";
import type {
  LearningLesson,
  LearningModule,
  LearningPlatform,
  LearningProblem,
  LearningTrack,
  LearningWorkspacePayload,
  ProblemDifficulty,
  ProblemStatus,
  UserLearningNote,
  UserLearningSession,
  UserProblemProgress,
} from "@/types/learning";

const VALID_STATUSES = new Set<ProblemStatus>([
  "Not Started",
  "Attempted",
  "Solved",
  "Needs Revision",
]);

function coerceStatus(raw: unknown): ProblemStatus {
  if (typeof raw === "string" && VALID_STATUSES.has(raw as ProblemStatus)) {
    return raw as ProblemStatus;
  }
  return "Not Started";
}

function coerceDifficulty(raw: unknown): ProblemDifficulty {
  if (raw === "Beginner" || raw === "Easy" || raw === "Medium") return raw;
  return "Easy";
}

function coercePlatform(raw: unknown): LearningPlatform {
  return raw === "GeeksforGeeks" ? "GeeksforGeeks" : "LeetCode";
}

function asStringArray(raw: unknown): string[] {
  return Array.isArray(raw) ? raw.map((item) => String(item)) : [];
}

function asThreeHints(raw: unknown): [string, string, string] {
  const arr = asStringArray(raw);
  return [arr[0] ?? "", arr[1] ?? "", arr[2] ?? ""];
}

function mapTrackRow(row: Record<string, unknown>): LearningTrack {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    subtitle: String(row.subtitle ?? ""),
    description: String(row.description ?? ""),
    primaryLanguage: String(row.primary_language ?? "Java"),
    weeklyTargetCount: Number(row.weekly_target_count ?? 7),
    iconName: String(row.icon_name ?? "Code2"),
    isActive: Boolean(row.is_active ?? true),
    sortOrder: Number(row.sort_order ?? 0),
  };
}

function mapModuleRow(row: Record<string, unknown>): LearningModule {
  return {
    id: String(row.id),
    trackId: String(row.track_id),
    slug: String(row.slug),
    title: String(row.title),
    description: String(row.description ?? ""),
    prerequisites: asStringArray(row.prerequisites),
    learnFirstBullets: asStringArray(row.learn_first_bullets),
    estimatedHours: Number(row.estimated_hours ?? 5),
    sortOrder: Number(row.sort_order ?? 0),
  };
}

function mapLessonRow(row: Record<string, unknown>): LearningLesson {
  return {
    id: String(row.id),
    trackId: String(row.track_id),
    moduleId: String(row.module_id),
    slug: String(row.slug),
    title: String(row.title),
    summary: String(row.summary ?? ""),
    keyConcepts: asStringArray(row.key_concepts),
    prerequisites: asStringArray(row.prerequisites),
    codeExample: String(row.code_example ?? ""),
    language: String(row.language ?? "Java"),
    sortOrder: Number(row.sort_order ?? 0),
  };
}

function mapProblemRow(row: Record<string, unknown>): LearningProblem {
  return {
    id: String(row.id),
    trackId: String(row.track_id),
    moduleId: String(row.module_id),
    lessonId: row.lesson_id ? String(row.lesson_id) : null,
    slug: String(row.slug),
    title: String(row.title),
    topic: String(row.topic),
    subtopic: String(row.subtopic ?? ""),
    difficulty: coerceDifficulty(row.difficulty),
    summary: String(row.summary ?? ""),
    externalPlatform: coercePlatform(row.external_platform),
    externalUrl: String(row.external_url),
    language: String(row.language ?? "Java"),
    learningObjective: String(row.learning_objective ?? ""),
    prerequisites: asStringArray(row.prerequisites),
    hints: asThreeHints(row.hints),
    approachExplanation: String(row.approach_explanation ?? ""),
    timeComplexity: String(row.time_complexity ?? ""),
    spaceComplexity: String(row.space_complexity ?? ""),
    referenceSolution: String(row.reference_solution ?? ""),
    commonMistakes: asStringArray(row.common_mistakes),
    relatedConcepts: asStringArray(row.related_concepts),
    sequenceOrder: Number(row.sequence_order ?? 0),
  };
}

export function mapProgressRow(
  row: Record<string, unknown>
): UserProblemProgress {
  return {
    id: row.id ? String(row.id) : undefined,
    problemId: String(row.problem_id),
    trackId: String(row.track_id),
    status: coerceStatus(row.status),
    attemptCount: Math.max(0, Number(row.attempt_count ?? 0)),
    timeSpentMinutes: Math.max(0, Number(row.time_spent_minutes ?? 0)),
    lastAttemptedDate: row.last_attempted_date
      ? String(row.last_attempted_date)
      : null,
    isFavorite: Boolean(row.is_favorite),
    hintsUsed: Boolean(row.hints_used),
    hintsRevealedCount: Math.min(
      3,
      Math.max(0, Number(row.hints_revealed_count ?? 0))
    ),
    revisionDate: row.revision_date ? String(row.revision_date) : null,
    solvedAt: row.solved_at ? String(row.solved_at) : null,
    updatedAt: String(row.updated_at ?? ""),
  };
}

export function mapNoteRow(row: Record<string, unknown>): UserLearningNote {
  return {
    id: row.id ? String(row.id) : undefined,
    problemId: String(row.problem_id),
    trackId: String(row.track_id),
    moduleId: row.module_id ? String(row.module_id) : null,
    noteText: String(row.note_text ?? ""),
    codeSnippet: String(row.code_snippet ?? ""),
    updatedAt: String(row.updated_at ?? ""),
  };
}

export function mapSessionRow(row: Record<string, unknown>): UserLearningSession {
  const rawAction = row.action_type;
  const actionType: UserLearningSession["actionType"] =
    rawAction === "revision" ||
    rawAction === "lesson" ||
    rawAction === "attempt"
      ? rawAction
      : "practice";

  return {
    id: String(row.id),
    trackId: String(row.track_id),
    moduleId: row.module_id ? String(row.module_id) : null,
    problemId: row.problem_id ? String(row.problem_id) : null,
    sessionDate: String(row.session_date),
    durationMinutes: Math.max(0, Number(row.duration_minutes ?? 0)),
    problemsAttempted: Math.max(0, Number(row.problems_attempted ?? 0)),
    problemsSolved: Math.max(0, Number(row.problems_solved ?? 0)),
    actionType,
    notes: String(row.notes ?? ""),
    createdAt: String(row.created_at ?? ""),
  };
}

export async function loadUserLearningPayload(
  supabase: SupabaseClient,
  user: User,
  trackSlugOrId: string
): Promise<LearningWorkspacePayload | null> {
  if (!/^[a-z0-9_-]{1,64}$/i.test(trackSlugOrId)) {
    return null;
  }
  const staticBundle = getTrackBundleBySlugOrId(trackSlugOrId);
  let migrationsPending = false;

  let track: LearningTrack | null = staticBundle?.track ?? null;
  let modules: LearningModule[] = staticBundle?.modules ?? [];
  let lessons: LearningLesson[] = staticBundle?.lessons ?? [];
  let problems: LearningProblem[] = staticBundle?.problems ?? [];

  // Attempt reading shared learning catalog from Supabase first
  const { data: dbTrack, error: trackErr } = await supabase
    .from("learning_tracks")
    .select("*")
    .or(`slug.eq.${trackSlugOrId},id.eq.${trackSlugOrId}`)
    .maybeSingle();

  if (trackErr || !dbTrack) {
    // Migrations 0003 / 0004 may not have been executed yet in Supabase
    migrationsPending = true;
    if (!track) return null;
  } else {
    track = mapTrackRow(dbTrack as Record<string, unknown>);
    const [modRes, lessonRes, probRes] = await Promise.all([
      supabase
        .from("learning_modules")
        .select("*")
        .eq("track_id", track.id)
        .order("sort_order", { ascending: true }),
      supabase
        .from("learning_lessons")
        .select("*")
        .eq("track_id", track.id)
        .order("sort_order", { ascending: true }),
      supabase
        .from("learning_problems")
        .select("*")
        .eq("track_id", track.id)
        .order("sequence_order", { ascending: true }),
    ]);

    if (
      !modRes.error &&
      modRes.data?.length &&
      !probRes.error &&
      probRes.data?.length
    ) {
      modules = (modRes.data as Record<string, unknown>[]).map(mapModuleRow);
      lessons = (
        (lessonRes.data ?? []) as Record<string, unknown>[]
      ).map(mapLessonRow);
      problems = (probRes.data as Record<string, unknown>[]).map(mapProblemRow);
    } else {
      migrationsPending = true;
    }
  }

  const progressByProblemId: Record<string, UserProblemProgress> = {};
  const notesByProblemId: Record<string, UserLearningNote> = {};
  let sessions: UserLearningSession[] = [];

  if (!migrationsPending && track) {
    const [progRes, notesRes, sessRes] = await Promise.all([
      supabase
        .from("user_problem_progress")
        .select("*")
        .eq("user_id", user.id)
        .eq("track_id", track.id),
      supabase
        .from("user_learning_notes")
        .select("*")
        .eq("user_id", user.id)
        .eq("track_id", track.id),
      supabase
        .from("user_learning_sessions")
        .select("*")
        .eq("user_id", user.id)
        .eq("track_id", track.id)
        .order("session_date", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(120),
    ]);

    if (progRes.error || notesRes.error || sessRes.error) {
      migrationsPending = true;
    } else {
      for (const row of (progRes.data ?? []) as Record<string, unknown>[]) {
        const mapped = mapProgressRow(row);
        progressByProblemId[mapped.problemId] = mapped;
      }
      for (const row of (notesRes.data ?? []) as Record<string, unknown>[]) {
        const mapped = mapNoteRow(row);
        notesByProblemId[mapped.problemId] = mapped;
      }
      sessions = ((sessRes.data ?? []) as Record<string, unknown>[]).map(
        mapSessionRow
      );
    }
  }

  return {
    track,
    modules,
    lessons,
    problems,
    progressByProblemId,
    notesByProblemId,
    sessions,
    migrationsPending,
  };
}
