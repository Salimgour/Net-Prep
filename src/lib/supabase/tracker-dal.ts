import type { SupabaseClient, User } from "@supabase/supabase-js";
import { CORE_NUMERICAL_TOPICS } from "@/data/numericals";
import { ROADMAP_DATA } from "@/data/roadmap";
import { SUBJECT_NAMES } from "@/data/subjects";
import { buildCoachSnapshot } from "@/lib/ai-context";
import {
  ALL_WEEKDAYS,
  DEFAULT_SETTINGS,
  DEFAULT_SUBJECT_PRIORITIES,
} from "@/lib/storage";
import type { AiChatMessage, AiCoachAnalysis } from "@/types/ai";
import type {
  DailyStudyLog,
  MockTestEntry,
  NumericalImportance,
  NumericalTopicDefinition,
  NumericalTopicProgress,
  PyqProgressRecord,
  RevisionItem,
  RoadmapProgressItem,
  RoadmapStatus,
  RoadmapTopic,
  StudySettings,
  SubjectName,
  SubjectPriority,
  TrackerState,
  UserProfile,
  UserRoadmap,
  WeekdayCode,
} from "@/types/tracker";

export const DEFAULT_TEMPLATE_ID = "ugc-net-cs-2027-default";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_REGEX.test(value);
}

function isSubjectName(val: unknown): val is SubjectName {
  return typeof val === "string" && (SUBJECT_NAMES as string[]).includes(val);
}

function coerceNumericalImportance(val: unknown): NumericalImportance {
  if (val === "High" || val === "Medium" || val === "Low") return val;
  return "Medium";
}

function coerceWeekdayList(
  arr: unknown,
  fallback: WeekdayCode[]
): WeekdayCode[] {
  if (!Array.isArray(arr)) return [...fallback];
  const valid = arr.filter(
    (d): d is WeekdayCode =>
      typeof d === "string" && (ALL_WEEKDAYS as string[]).includes(d)
  );
  return valid;
}

function coerceSubjectPriorities(
  raw: unknown
): Partial<Record<SubjectName, SubjectPriority>> {
  const result: Partial<Record<SubjectName, SubjectPriority>> = {
    ...DEFAULT_SUBJECT_PRIORITIES,
  };
  if (typeof raw === "object" && raw !== null && !Array.isArray(raw)) {
    const obj = raw as Record<string, unknown>;
    for (const s of SUBJECT_NAMES) {
      if (obj[s] === "High" || obj[s] === "Medium" || obj[s] === "Low") {
        result[s] = obj[s];
      }
    }
  }
  return result;
}

export interface DefaultTemplateInfo {
  id: string;
  title: string;
  description: string;
  examTarget: string;
  topicCount: number;
}

export interface AiCoachHistoryPayload {
  latestAnalysis: AiCoachAnalysis | null;
  chatMessages: AiChatMessage[];
}

export interface UserTrackerBootstrapPayload {
  state: TrackerState;
  aiHistory: AiCoachHistoryPayload;
  defaultTemplate: DefaultTemplateInfo;
  needsRoadmapSetup: boolean;
}

export async function ensureProfileAndPreferences(
  supabase: SupabaseClient,
  user: User
): Promise<void> {
  const fullNameFromMeta =
    (typeof user.user_metadata?.full_name === "string" &&
      user.user_metadata.full_name.trim()) ||
    (typeof user.user_metadata?.name === "string" &&
      user.user_metadata.name.trim()) ||
    (user.email ? user.email.split("@")[0] : "NET Aspirant");

  const avatarFromMeta =
    typeof user.user_metadata?.avatar_url === "string"
      ? user.user_metadata.avatar_url
      : null;

  const { data: existingProfile } = await supabase
    .from("profiles")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!existingProfile) {
    await supabase.from("profiles").upsert(
      {
        id: user.id,
        user_id: user.id,
        email: user.email ?? null,
        full_name: fullNameFromMeta,
        avatar_url: avatarFromMeta,
      },
      { onConflict: "id" }
    );
  }

  await supabase.from("user_preferences").upsert(
    {
      user_id: user.id,
    },
    { onConflict: "user_id", ignoreDuplicates: true }
  );
}

export async function getDefaultTemplateOverview(
  supabase: SupabaseClient
): Promise<DefaultTemplateInfo> {
  const { data: tpl } = await supabase
    .from("default_roadmap_templates")
    .select("id, title, description, exam_target")
    .eq("id", DEFAULT_TEMPLATE_ID)
    .maybeSingle();

  if (!tpl) {
    return {
      id: DEFAULT_TEMPLATE_ID,
      title: "UGC NET CS (Paper 2) & JRF — Jan to Jun 2027",
      description:
        "Complete 181-day Computer Science Paper 2 roadmap covering core syllabus (Jan–Apr), revision & mocks (May), and full-length mock tests (June).",
      examTarget: DEFAULT_SETTINGS.examTargetLabel,
      topicCount: ROADMAP_DATA.length,
    };
  }

  const { count } = await supabase
    .from("default_roadmap_template_topics")
    .select("id", { count: "exact", head: true })
    .eq("template_id", tpl.id);

  return {
    id: tpl.id,
    title: tpl.title,
    description: tpl.description,
    examTarget: tpl.exam_target,
    topicCount: count && count > 0 ? count : ROADMAP_DATA.length,
  };
}

export async function copyDefaultTemplateForUser(
  supabase: SupabaseClient,
  user: User,
  options?: {
    title?: string;
    description?: string;
    makeActive?: boolean;
    templateId?: string;
  }
): Promise<{ roadmap: UserRoadmap; topicsCount: number }> {
  const templateId = options?.templateId || DEFAULT_TEMPLATE_ID;
  const makeActive = options?.makeActive !== false;

  const { data: templateRow } = await supabase
    .from("default_roadmap_templates")
    .select("id, title, description")
    .eq("id", templateId)
    .maybeSingle();

  const { data: templateTopics } = await supabase
    .from("default_roadmap_template_topics")
    .select("*")
    .eq("template_id", templateId)
    .order("sort_order", { ascending: true });

  const topicsSource =
    templateTopics && templateTopics.length > 0
      ? templateTopics.map((row) => ({
          topic_key: String(row.topic_key),
          scheduled_date: String(row.scheduled_date),
          month_key: String(row.month_key),
          subject_label: String(row.subject_label),
          primary_subject: row.primary_subject
            ? String(row.primary_subject)
            : null,
          subjects_covered: Array.isArray(row.subjects_covered)
            ? row.subjects_covered.map(String)
            : [],
          topic: String(row.topic),
          learning_objectives: Array.isArray(row.learning_objectives)
            ? row.learning_objectives.map(String)
            : [],
          numerical_importance: coerceNumericalImportance(
            row.numerical_importance
          ),
          pyq_target:
            typeof row.pyq_target === "number" ? row.pyq_target : null,
          is_mock_or_revision_day: Boolean(row.is_mock_or_revision_day),
          sort_order: Number(row.sort_order) || 0,
        }))
      : ROADMAP_DATA.map((item, idx) => ({
          topic_key: item.id,
          scheduled_date: item.date,
          month_key: item.month,
          subject_label: item.subjectLabel,
          primary_subject: item.primarySubject,
          subjects_covered: item.subjectsCovered,
          topic: item.topic,
          learning_objectives: item.learningObjectives,
          numerical_importance: item.numericalImportance,
          pyq_target: item.pyqTarget ?? null,
          is_mock_or_revision_day: Boolean(item.isMockOrRevisionDay),
          sort_order: idx + 1,
        }));

  if (makeActive) {
    await supabase
      .from("user_roadmaps")
      .update({ is_active: false })
      .eq("user_id", user.id);
  }

  const dates = topicsSource.map((t) => t.scheduled_date).sort();
  const startDate = dates[0] || "2027-01-01";
  const endDate = dates[dates.length - 1] || "2027-06-30";

  const { data: createdRoadmap, error: roadmapErr } = await supabase
    .from("user_roadmaps")
    .insert({
      user_id: user.id,
      title:
        options?.title?.trim() ||
        templateRow?.title ||
        "UGC NET CS (Paper 2) & JRF — Jan to Jun 2027",
      description:
        options?.description?.trim() ??
        templateRow?.description ??
        "Personal copy of the default UGC NET CS Paper 2 Jan–Jun 2027 preparation roadmap.",
      source_template_id: templateRow ? templateRow.id : null,
      is_active: makeActive,
      start_date: startDate,
      end_date: endDate,
    })
    .select("*")
    .single();

  if (roadmapErr || !createdRoadmap) {
    throw new Error(roadmapErr?.message || "Failed to create personal roadmap.");
  }

  const rowsToInsert = topicsSource.map((item) => ({
    user_id: user.id,
    roadmap_id: createdRoadmap.id,
    topic_key: item.topic_key,
    scheduled_date: item.scheduled_date,
    month_key: item.month_key,
    subject_label: item.subject_label,
    primary_subject: item.primary_subject,
    subjects_covered: item.subjects_covered,
    topic: item.topic,
    learning_objectives: item.learning_objectives,
    numerical_importance: item.numerical_importance,
    pyq_target: item.pyq_target,
    is_mock_or_revision_day: item.is_mock_or_revision_day,
    concept_done: false,
    numerical_done: false,
    pyq_done: false,
    revision_done: false,
    second_revision_done: false,
    notes: "",
    manual_status: null,
    sort_order: item.sort_order,
  }));

  const chunkSize = 150;
  for (let i = 0; i < rowsToInsert.length; i += chunkSize) {
    const chunk = rowsToInsert.slice(i, i + chunkSize);
    const { error: insertTopicsErr } = await supabase
      .from("user_roadmap_topics")
      .insert(chunk);
    if (insertTopicsErr) {
      throw new Error(insertTopicsErr.message);
    }
  }

  return {
    roadmap: {
      id: createdRoadmap.id,
      userId: createdRoadmap.user_id,
      title: createdRoadmap.title,
      description: createdRoadmap.description ?? "",
      sourceTemplateId: createdRoadmap.source_template_id ?? null,
      isActive: Boolean(createdRoadmap.is_active),
      startDate: String(createdRoadmap.start_date),
      endDate: String(createdRoadmap.end_date),
      createdAt: createdRoadmap.created_at,
      updatedAt: createdRoadmap.updated_at,
    },
    topicsCount: rowsToInsert.length,
  };
}

export async function createCustomRoadmapForUser(
  supabase: SupabaseClient,
  user: User,
  params: {
    title: string;
    description?: string;
    startDate?: string;
    endDate?: string;
    makeActive?: boolean;
  }
): Promise<UserRoadmap> {
  const makeActive = params.makeActive !== false;
  if (makeActive) {
    await supabase
      .from("user_roadmaps")
      .update({ is_active: false })
      .eq("user_id", user.id);
  }

  const { data: created, error } = await supabase
    .from("user_roadmaps")
    .insert({
      user_id: user.id,
      title: params.title.trim() || "My Custom NET CS Roadmap",
      description:
        params.description?.trim() ||
        "Custom personal preparation schedule for UGC NET CS & JRF.",
      source_template_id: null,
      is_active: makeActive,
      start_date: params.startDate || "2027-01-01",
      end_date: params.endDate || "2027-06-30",
    })
    .select("*")
    .single();

  if (error || !created) {
    throw new Error(error?.message || "Failed to create custom roadmap.");
  }

  return {
    id: created.id,
    userId: created.user_id,
    title: created.title,
    description: created.description ?? "",
    sourceTemplateId: created.source_template_id ?? null,
    isActive: Boolean(created.is_active),
    startDate: String(created.start_date),
    endDate: String(created.end_date),
    createdAt: created.created_at,
    updatedAt: created.updated_at,
  };
}

export async function loadUserTrackerPayload(
  supabase: SupabaseClient,
  user: User
): Promise<UserTrackerBootstrapPayload> {
  await ensureProfileAndPreferences(supabase, user);

  const [
    profileRes,
    prefsRes,
    roadmapsRes,
    studyLogsRes,
    mockTestsRes,
    revisionsRes,
    numericalsRes,
    pyqRes,
    aiHistoryRes,
    defaultTemplate,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("user_preferences")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("user_roadmaps")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true }),
    supabase
      .from("study_logs")
      .select("*")
      .eq("user_id", user.id)
      .order("study_date", { ascending: true }),
    supabase
      .from("mock_tests")
      .select("*")
      .eq("user_id", user.id)
      .order("test_date", { ascending: true }),
    supabase
      .from("revision_records")
      .select("*")
      .eq("user_id", user.id)
      .order("scheduled_date", { ascending: true }),
    supabase
      .from("numerical_progress")
      .select("*")
      .eq("user_id", user.id),
    supabase.from("pyq_progress").select("*").eq("user_id", user.id),
    supabase
      .from("ai_coach_history")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(60),
    getDefaultTemplateOverview(supabase),
  ]);

  const profileRow = profileRes.data;
  const profile: UserProfile = {
    id: profileRow?.id ?? user.id,
    userId: user.id,
    email: profileRow?.email ?? user.email ?? "",
    fullName:
      profileRow?.full_name ??
      (typeof user.user_metadata?.full_name === "string"
        ? user.user_metadata.full_name
        : user.email?.split("@")[0] ?? "NET Aspirant"),
    avatarUrl:
      profileRow?.avatar_url ??
      (typeof user.user_metadata?.avatar_url === "string"
        ? user.user_metadata.avatar_url
        : null),
    targetExam: profileRow?.target_exam ?? DEFAULT_SETTINGS.examTargetLabel,
  };

  const prefRow = prefsRes.data;
  const studyDays = coerceWeekdayList(
    prefRow?.study_days,
    DEFAULT_SETTINGS.studyDays
  );
  const rawRestDays = coerceWeekdayList(
    prefRow?.rest_days,
    DEFAULT_SETTINGS.restDays
  );
  const studySet = new Set(studyDays);
  const restDays = ALL_WEEKDAYS.filter(
    (d) => rawRestDays.includes(d) && !studySet.has(d)
  );
  for (const d of ALL_WEEKDAYS) {
    if (!studySet.has(d) && !restDays.includes(d)) {
      restDays.push(d);
    }
  }

  const settings: StudySettings = {
    dailyStudyTargetMinutes:
      Number(prefRow?.daily_study_target_minutes) ||
      DEFAULT_SETTINGS.dailyStudyTargetMinutes,
    conceptTargetMinutes:
      typeof prefRow?.concept_target_minutes === "number"
        ? prefRow.concept_target_minutes
        : DEFAULT_SETTINGS.conceptTargetMinutes,
    numericalTargetMinutes:
      typeof prefRow?.numerical_target_minutes === "number"
        ? prefRow.numerical_target_minutes
        : DEFAULT_SETTINGS.numericalTargetMinutes,
    pyqTargetMinutes:
      typeof prefRow?.pyq_target_minutes === "number"
        ? prefRow.pyq_target_minutes
        : DEFAULT_SETTINGS.pyqTargetMinutes,
    revisionTargetMinutes:
      typeof prefRow?.revision_target_minutes === "number"
        ? prefRow.revision_target_minutes
        : DEFAULT_SETTINGS.revisionTargetMinutes,
    dailyPyqTarget:
      Number(prefRow?.daily_pyq_target) || DEFAULT_SETTINGS.dailyPyqTarget,
    weeklyMockQuestionTarget:
      Number(prefRow?.weekly_mock_question_target) ||
      DEFAULT_SETTINGS.weeklyMockQuestionTarget,
    prepStartDate: prefRow?.prep_start_date
      ? String(prefRow.prep_start_date)
      : DEFAULT_SETTINGS.prepStartDate,
    examTargetLabel:
      prefRow?.exam_target_label || DEFAULT_SETTINGS.examTargetLabel,
    examTargetDate: prefRow?.exam_target_date
      ? String(prefRow.exam_target_date)
      : "",
    theme:
      prefRow?.theme === "light" ||
      prefRow?.theme === "dark" ||
      prefRow?.theme === "system"
        ? prefRow.theme
        : DEFAULT_SETTINGS.theme,
    geminiModel: prefRow?.gemini_model || DEFAULT_SETTINGS.geminiModel,
    subjectPriorities: coerceSubjectPriorities(prefRow?.subject_priorities),
    studyDays,
    restDays,
    migratedFromLocalAt: prefRow?.migrated_from_local_at ?? null,
  };

  const roadmaps: UserRoadmap[] = (roadmapsRes.data ?? []).map((r) => ({
    id: String(r.id),
    userId: String(r.user_id),
    title: String(r.title),
    description: String(r.description ?? ""),
    sourceTemplateId: r.source_template_id ? String(r.source_template_id) : null,
    isActive: Boolean(r.is_active),
    startDate: String(r.start_date),
    endDate: String(r.end_date),
    createdAt: r.created_at ? String(r.created_at) : undefined,
    updatedAt: r.updated_at ? String(r.updated_at) : undefined,
  }));

  const activeRoadmap =
    roadmaps.find((r) => r.isActive) ?? roadmaps[0] ?? null;
  const activeRoadmapId = activeRoadmap?.id ?? null;

  const roadmapTopics: RoadmapTopic[] = [];
  const roadmapProgress: Record<string, RoadmapProgressItem> = {};

  if (activeRoadmapId) {
    const { data: topicRows } = await supabase
      .from("user_roadmap_topics")
      .select("*")
      .eq("user_id", user.id)
      .eq("roadmap_id", activeRoadmapId)
      .order("scheduled_date", { ascending: true })
      .order("sort_order", { ascending: true });

    for (const row of topicRows ?? []) {
      const topicKey = String(row.topic_key);
      const primarySubject = isSubjectName(row.primary_subject)
        ? row.primary_subject
        : null;
      const subjectsCovered = Array.isArray(row.subjects_covered)
        ? row.subjects_covered.filter(isSubjectName)
        : [];
      const manualStatus: RoadmapStatus | null =
        row.manual_status === "Not Started" ||
        row.manual_status === "In Progress" ||
        row.manual_status === "Completed"
          ? row.manual_status
          : null;

      roadmapTopics.push({
        id: topicKey,
        dbId: String(row.id),
        roadmapId: String(row.roadmap_id),
        date: String(row.scheduled_date),
        month: String(row.month_key),
        subjectLabel: String(row.subject_label),
        primarySubject,
        subjectsCovered,
        topic: String(row.topic),
        learningObjectives: Array.isArray(row.learning_objectives)
          ? row.learning_objectives.map(String)
          : [],
        numericalImportance: coerceNumericalImportance(row.numerical_importance),
        pyqTarget:
          typeof row.pyq_target === "number" ? row.pyq_target : undefined,
        isMockOrRevisionDay: Boolean(row.is_mock_or_revision_day),
        sortOrder: typeof row.sort_order === "number" ? row.sort_order : 0,
      });

      roadmapProgress[topicKey] = {
        conceptDone: Boolean(row.concept_done),
        numericalDone: Boolean(row.numerical_done),
        pyqDone: Boolean(row.pyq_done),
        revisionDone: Boolean(row.revision_done),
        secondRevisionDone: Boolean(row.second_revision_done),
        notes: String(row.notes ?? ""),
        manualStatus,
        updatedAt: row.updated_at ? String(row.updated_at) : undefined,
      };
    }
  }

  const studyLogs: DailyStudyLog[] = (studyLogsRes.data ?? []).map((row) => ({
    id: String(row.id),
    date: String(row.study_date),
    conceptMinutes: Number(row.concept_minutes) || 0,
    numericalMinutes: Number(row.numerical_minutes) || 0,
    pyqMinutes: Number(row.pyq_minutes) || 0,
    revisionMinutes: Number(row.revision_minutes) || 0,
    questionsSolved: Number(row.questions_solved) || 0,
    correctAnswers: Number(row.correct_answers) || 0,
    notes: String(row.notes ?? ""),
    createdAt: row.created_at ? String(row.created_at) : "",
    updatedAt: row.updated_at ? String(row.updated_at) : "",
  }));

  const numericalProgress: Record<string, NumericalTopicProgress> = {};
  const customNumericalTopics: NumericalTopicDefinition[] = [];
  const coreIds = new Set(CORE_NUMERICAL_TOPICS.map((t) => t.id));

  for (const row of numericalsRes.data ?? []) {
    const key = String(row.topic_key);
    const status =
      row.status === "Practicing" || row.status === "Strong"
        ? row.status
        : "Not Started";
    numericalProgress[key] = {
      status,
      questionsPracticed: Number(row.questions_practiced) || 0,
      lastPracticedDate: row.last_practiced_date
        ? String(row.last_practiced_date)
        : undefined,
      notes: row.notes ? String(row.notes) : undefined,
    };

    if (Boolean(row.is_custom) || !coreIds.has(key)) {
      const subject = isSubjectName(row.subject) ? row.subject : "DBMS";
      customNumericalTopics.push({
        id: key,
        subject,
        topic: String(row.topic_name),
        focusAreas: String(row.focus_areas ?? ""),
        linkedRoadmapIds: Array.isArray(row.linked_roadmap_keys)
          ? row.linked_roadmap_keys.map(String)
          : [],
        isCustom: true,
      });
    }
  }

  const pyqProgress: Record<string, PyqProgressRecord> = {};
  const activeTopicIdsByDbId = new Map(
    roadmapTopics.filter((t) => t.dbId).map((t) => [t.dbId!, t.id])
  );
  for (const row of pyqRes.data ?? []) {
    const rawKey = String(row.topic_key);
    const roadmapTopicId = row.roadmap_topic_id
      ? String(row.roadmap_topic_id)
      : null;
    // Map scoped key ("roadmapId::topicKey") or direct key to active topic key
    const scopedMatch = roadmapTopicId
      ? activeTopicIdsByDbId.get(roadmapTopicId)
      : undefined;
    const strippedKey =
      activeRoadmapId && rawKey.startsWith(`${activeRoadmapId}::`)
        ? rawKey.slice(activeRoadmapId.length + 2)
        : rawKey;
    const displayKey = scopedMatch || strippedKey;

    pyqProgress[displayKey] = {
      id: String(row.id),
      topicKey: rawKey,
      roadmapTopicId,
      subject: String(row.subject),
      targetQuestions: Number(row.target_questions) || 20,
      solvedQuestions: Number(row.solved_questions) || 0,
      correctQuestions: Number(row.correct_questions) || 0,
      completed: Boolean(row.completed),
      lastPracticedDate: row.last_practiced_date
        ? String(row.last_practiced_date)
        : null,
      notes: String(row.notes ?? ""),
    };
  }

  const mockTests: MockTestEntry[] = (mockTestsRes.data ?? []).map((row) => ({
    id: String(row.id),
    testName: String(row.test_name),
    date: String(row.test_date),
    paperOrSubject: String(row.paper_or_subject),
    marksObtained: Number(row.marks_obtained) || 0,
    totalMarks: Number(row.total_marks) || 100,
    questionsAttempted: Number(row.questions_attempted) || 0,
    correctAnswers: Number(row.correct_answers) || 0,
    incorrectAnswers: Number(row.incorrect_answers) || 0,
    manualAccuracy:
      typeof row.manual_accuracy === "number" ? row.manual_accuracy : null,
    weakSubjects: Array.isArray(row.weak_subjects)
      ? row.weak_subjects.filter(isSubjectName)
      : [],
    weakTopics: Array.isArray(row.weak_topics)
      ? row.weak_topics.map(String)
      : [],
    notes: String(row.notes ?? ""),
    createdAt: row.created_at ? String(row.created_at) : "",
  }));

  const revisions: RevisionItem[] = (revisionsRes.data ?? []).map((row) => ({
    id: String(row.id),
    topic: String(row.topic),
    subject: isSubjectName(row.subject) ? row.subject : "Mixed / General",
    roadmapId: row.roadmap_topic_key ? String(row.roadmap_topic_key) : undefined,
    scheduledDate: String(row.scheduled_date),
    priority:
      row.priority === "High" || row.priority === "Low"
        ? row.priority
        : "Medium",
    revisionCycle: row.revision_cycle === 2 ? 2 : 1,
    completed: Boolean(row.completed),
    completedAt: row.completed_at ? String(row.completed_at) : undefined,
    notes: String(row.notes ?? ""),
    createdAt: row.created_at ? String(row.created_at) : "",
  }));

  const historyRows = aiHistoryRes.data ?? [];
  const latestAnalysisRow = historyRows.find(
    (h) => h.entry_type === "analysis" && h.analysis_json
  );
  const latestAnalysis = latestAnalysisRow
    ? (latestAnalysisRow.analysis_json as AiCoachAnalysis)
    : null;

  const chatMessages: AiChatMessage[] = historyRows
    .filter((h) => h.entry_type === "chat_user" || h.entry_type === "chat_model")
    .reverse()
    .map((h) => ({
      id: String(h.id),
      role: h.entry_type === "chat_user" ? "user" : "model",
      text: String(h.entry_type === "chat_user" ? h.prompt_text ?? "" : h.response_text ?? ""),
      createdAt: h.created_at ? String(h.created_at) : "",
    }));

  return {
    state: {
      schemaVersion: 2,
      profile,
      roadmaps,
      activeRoadmapId,
      roadmapTopics,
      roadmapProgress,
      studyLogs,
      numericalProgress,
      customNumericalTopics,
      pyqProgress,
      mockTests,
      revisions,
      settings,
    },
    aiHistory: {
      latestAnalysis,
      chatMessages,
    },
    defaultTemplate,
    needsRoadmapSetup: roadmaps.length === 0,
  };
}

export async function loadUserCoachSnapshotOnServer(
  supabase: SupabaseClient,
  user: User,
  todayISO: string
) {
  const payload = await loadUserTrackerPayload(supabase, user);
  return {
    snapshot: buildCoachSnapshot(payload.state, todayISO),
    settings: payload.state.settings,
  };
}
