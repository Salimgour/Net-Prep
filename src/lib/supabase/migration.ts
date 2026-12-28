import type { SupabaseClient, User } from "@supabase/supabase-js";
import { CORE_NUMERICAL_TOPICS } from "@/data/numericals";
import { ROADMAP_BY_ID } from "@/data/roadmap";
import { SUBJECT_NAMES } from "@/data/subjects";
import { sanitizeTrackerState } from "@/lib/storage";
import {
  copyDefaultTemplateForUser,
  loadUserTrackerPayload,
  type UserTrackerBootstrapPayload,
} from "@/lib/supabase/tracker-dal";
import type { NumericalPracticeStatus, SubjectName } from "@/types/tracker";

export type MigrationConflictMode = "merge" | "overwrite";

export interface MigrationCounts {
  roadmapTopicsUpdated: number;
  studyLogsImported: number;
  studyLogsSkipped: number;
  numericalsImported: number;
  numericalsSkipped: number;
  mockTestsImported: number;
  mockTestsSkipped: number;
  revisionsImported: number;
  revisionsSkipped: number;
}

export interface MigrateLocalResult {
  ok: true;
  requiresConfirmation?: false;
  counts: MigrationCounts;
  payload: UserTrackerBootstrapPayload;
}

export interface MigrationConflictCheck {
  ok: true;
  requiresConfirmation: true;
  existingCloudCounts: {
    roadmapTopicsCompleted: number;
    studyLogs: number;
    mockTests: number;
    revisions: number;
    numericals: number;
  };
}

function slugPart(val: string): string {
  return val
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32);
}

export async function inspectExistingCloudData(
  supabase: SupabaseClient,
  user: User
) {
  const [topicsRes, logsRes, mocksRes, revsRes, numRes, prefsRes] =
    await Promise.all([
      supabase
        .from("user_roadmap_topics")
        .select("id, concept_done, numerical_done, pyq_done, revision_done, second_revision_done, notes")
        .eq("user_id", user.id),
      supabase
        .from("study_logs")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id),
      supabase
        .from("mock_tests")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id),
      supabase
        .from("revision_records")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id),
      supabase
        .from("numerical_progress")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id),
      supabase
        .from("user_preferences")
        .select("migrated_from_local_at")
        .eq("user_id", user.id)
        .maybeSingle(),
    ]);

  const roadmapTopicsCompleted = (topicsRes.data ?? []).filter(
    (t) =>
      t.concept_done ||
      t.numerical_done ||
      t.pyq_done ||
      t.revision_done ||
      t.second_revision_done ||
      Boolean(t.notes?.trim())
  ).length;

  const existingCloudCounts = {
    roadmapTopicsCompleted,
    studyLogs: logsRes.count ?? 0,
    mockTests: mocksRes.count ?? 0,
    revisions: revsRes.count ?? 0,
    numericals: numRes.count ?? 0,
  };

  const hasCloudProgress =
    existingCloudCounts.roadmapTopicsCompleted > 0 ||
    existingCloudCounts.studyLogs > 0 ||
    existingCloudCounts.mockTests > 0 ||
    existingCloudCounts.revisions > 0 ||
    existingCloudCounts.numericals > 0 ||
    Boolean(prefsRes.data?.migrated_from_local_at);

  return { hasCloudProgress, existingCloudCounts };
}

export async function migrateLocalStateToUser(params: {
  supabase: SupabaseClient;
  user: User;
  rawLocalState: unknown;
  conflictMode?: MigrationConflictMode;
  applySettings?: boolean;
}): Promise<MigrateLocalResult | MigrationConflictCheck> {
  const { supabase, user, rawLocalState, conflictMode, applySettings } = params;
  const sanitized = sanitizeTrackerState(rawLocalState);

  const { hasCloudProgress, existingCloudCounts } =
    await inspectExistingCloudData(supabase, user);

  if (hasCloudProgress && !conflictMode) {
    return {
      ok: true,
      requiresConfirmation: true,
      existingCloudCounts,
    };
  }

  const mode: MigrationConflictMode = conflictMode ?? "merge";
  const counts: MigrationCounts = {
    roadmapTopicsUpdated: 0,
    studyLogsImported: 0,
    studyLogsSkipped: 0,
    numericalsImported: 0,
    numericalsSkipped: 0,
    mockTestsImported: 0,
    mockTestsSkipped: 0,
    revisionsImported: 0,
    revisionsSkipped: 0,
  };

  if (mode === "overwrite") {
    await Promise.all([
      supabase.from("pyq_progress").delete().eq("user_id", user.id),
      supabase.from("study_logs").delete().eq("user_id", user.id),
      supabase.from("mock_tests").delete().eq("user_id", user.id),
      supabase.from("revision_records").delete().eq("user_id", user.id),
      supabase.from("numerical_progress").delete().eq("user_id", user.id),
      supabase.from("user_roadmap_topics").delete().eq("user_id", user.id),
      supabase.from("user_roadmaps").delete().eq("user_id", user.id),
    ]);
  }

  // Ensure user has an active roadmap to receive migrated roadmap progress
  const { data: existingRoadmaps } = await supabase
    .from("user_roadmaps")
    .select("id, is_active")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  let activeRoadmapId =
    existingRoadmaps?.find((r) => r.is_active)?.id ??
    existingRoadmaps?.[0]?.id ??
    null;

  if (!activeRoadmapId) {
    const { roadmap } = await copyDefaultTemplateForUser(supabase, user, {
      makeActive: true,
    });
    activeRoadmapId = roadmap.id;
  }

  // Load topics belonging to the user's active roadmap
  const { data: topicRows } = await supabase
    .from("user_roadmap_topics")
    .select("*")
    .eq("user_id", user.id)
    .eq("roadmap_id", activeRoadmapId);

  const topicByKey = new Map((topicRows ?? []).map((t) => [String(t.topic_key), t]));

  // 1. Migrate roadmapProgress (and pyq_progress sync)
  const pyqRowsToUpsert: Array<Record<string, unknown>> = [];
  for (const [topicKey, localProg] of Object.entries(sanitized.roadmapProgress)) {
    const hasActivity =
      localProg.conceptDone ||
      localProg.numericalDone ||
      localProg.pyqDone ||
      localProg.revisionDone ||
      localProg.secondRevisionDone ||
      localProg.notes.trim().length > 0 ||
      Boolean(localProg.manualStatus);
    if (!hasActivity) continue;

    let cloudRow = topicByKey.get(topicKey);
    // If topic key was removed in custom roadmap or doesn't exist yet, restore from ROADMAP_BY_ID
    const fallbackDef = ROADMAP_BY_ID[topicKey];
    if (!cloudRow && fallbackDef) {
      const def = fallbackDef;
      const { data: insertedTopic } = await supabase
        .from("user_roadmap_topics")
        .insert({
          user_id: user.id,
          roadmap_id: activeRoadmapId,
          topic_key: def.id,
          scheduled_date: def.date,
          month_key: def.month,
          subject_label: def.subjectLabel,
          primary_subject: def.primarySubject,
          subjects_covered: def.subjectsCovered,
          topic: def.topic,
          learning_objectives: def.learningObjectives,
          numerical_importance: def.numericalImportance,
          pyq_target: def.pyqTarget ?? null,
          is_mock_or_revision_day: Boolean(def.isMockOrRevisionDay),
        })
        .select("*")
        .single();
      if (insertedTopic) cloudRow = insertedTopic;
    }

    if (!cloudRow) continue;

    const merged =
      mode === "overwrite"
        ? {
            concept_done: localProg.conceptDone,
            numerical_done: localProg.numericalDone,
            pyq_done: localProg.pyqDone,
            revision_done: localProg.revisionDone,
            second_revision_done: Boolean(localProg.secondRevisionDone),
            notes: localProg.notes,
            manual_status: localProg.manualStatus ?? null,
          }
        : {
            concept_done: Boolean(cloudRow.concept_done) || localProg.conceptDone,
            numerical_done:
              Boolean(cloudRow.numerical_done) || localProg.numericalDone,
            pyq_done: Boolean(cloudRow.pyq_done) || localProg.pyqDone,
            revision_done:
              Boolean(cloudRow.revision_done) || localProg.revisionDone,
            second_revision_done:
              Boolean(cloudRow.second_revision_done) ||
              Boolean(localProg.secondRevisionDone),
            notes:
              String(cloudRow.notes ?? "").trim().length > 0
                ? String(cloudRow.notes)
                : localProg.notes,
            manual_status: cloudRow.manual_status ?? localProg.manualStatus ?? null,
          };

    const { error } = await supabase
      .from("user_roadmap_topics")
      .update(merged)
      .eq("id", cloudRow.id)
      .eq("user_id", user.id);

    if (!error) {
      counts.roadmapTopicsUpdated++;
      if (merged.pyq_done) {
        const targetQs =
          typeof cloudRow.pyq_target === "number" && cloudRow.pyq_target > 0
            ? cloudRow.pyq_target
            : sanitized.settings.dailyPyqTarget;
        pyqRowsToUpsert.push({
          user_id: user.id,
          roadmap_topic_id: cloudRow.id,
          topic_key: `${activeRoadmapId}::${topicKey}`,
          subject: String(cloudRow.primary_subject || cloudRow.subject_label),
          target_questions: targetQs,
          solved_questions: targetQs,
          completed: true,
        });
      }
    }
  }

  if (pyqRowsToUpsert.length > 0) {
    await supabase
      .from("pyq_progress")
      .upsert(pyqRowsToUpsert, {
        onConflict: "user_id,topic_key",
        ignoreDuplicates: mode === "merge",
      });
  }

  // 2. Migrate study_logs (prevent duplicates by client_id AND study_date)
  const { data: existingLogs } = await supabase
    .from("study_logs")
    .select("study_date, client_id")
    .eq("user_id", user.id);

  const existingLogDates = new Set(
    (existingLogs ?? []).map((l) => String(l.study_date))
  );
  const existingLogClients = new Set(
    (existingLogs ?? [])
      .map((l) => l.client_id)
      .filter((c): c is string => typeof c === "string" && c.length > 0)
  );

  for (const log of sanitized.studyLogs) {
    const clientId = log.id ? `local-${log.id}` : `local-log-${log.date}`;
    if (
      mode === "merge" &&
      (existingLogClients.has(clientId) || existingLogDates.has(log.date))
    ) {
      counts.studyLogsSkipped++;
      continue;
    }

    const { error } = await supabase.from("study_logs").upsert(
      {
        user_id: user.id,
        client_id: clientId,
        study_date: log.date,
        concept_minutes: Math.max(0, Math.round(log.conceptMinutes)),
        numerical_minutes: Math.max(0, Math.round(log.numericalMinutes)),
        pyq_minutes: Math.max(0, Math.round(log.pyqMinutes)),
        revision_minutes: Math.max(0, Math.round(log.revisionMinutes)),
        questions_solved: Math.max(0, Math.round(log.questionsSolved)),
        correct_answers: Math.min(
          Math.max(0, Math.round(log.questionsSolved)),
          Math.max(0, Math.round(log.correctAnswers))
        ),
        notes: log.notes,
      },
      { onConflict: "user_id,client_id", ignoreDuplicates: mode === "merge" }
    );

    if (!error) {
      counts.studyLogsImported++;
      existingLogDates.add(log.date);
      existingLogClients.add(clientId);
    }
  }

  // 3. Migrate numerical_progress & customNumericalTopics
  const coreById = new Map(CORE_NUMERICAL_TOPICS.map((t) => [t.id, t]));
  const customById = new Map(
    sanitized.customNumericalTopics.map((t) => [t.id, t])
  );
  const allLocalNumKeys = new Set([
    ...Object.keys(sanitized.numericalProgress),
    ...sanitized.customNumericalTopics.map((t) => t.id),
  ]);

  const { data: existingNumericals } = await supabase
    .from("numerical_progress")
    .select("topic_key")
    .eq("user_id", user.id);
  const existingNumKeys = new Set(
    (existingNumericals ?? []).map((n) => String(n.topic_key))
  );

  for (const key of allLocalNumKeys) {
    const customDef = customById.get(key);
    const coreDef = coreById.get(key);
    const prog = sanitized.numericalProgress[key];

    const hasMeaningfulProgress =
      Boolean(customDef) ||
      Boolean(
        prog &&
          (prog.questionsPracticed > 0 ||
            prog.status !== "Not Started" ||
            prog.notes?.trim())
      );
    if (!hasMeaningfulProgress || (!coreDef && !customDef)) continue;

    if (mode === "merge" && existingNumKeys.has(key)) {
      counts.numericalsSkipped++;
      continue;
    }

    const def = customDef ?? coreDef!;
    const status: NumericalPracticeStatus = prog?.status ?? "Not Started";

    const { error } = await supabase.from("numerical_progress").upsert(
      {
        user_id: user.id,
        topic_key: key,
        subject: def.subject,
        topic_name: def.topic,
        focus_areas: def.focusAreas,
        linked_roadmap_keys: def.linkedRoadmapIds,
        is_custom: Boolean(customDef),
        status,
        questions_practiced: Math.max(0, prog?.questionsPracticed ?? 0),
        last_practiced_date: prog?.lastPracticedDate || null,
        notes: prog?.notes ?? "",
      },
      { onConflict: "user_id,topic_key", ignoreDuplicates: mode === "merge" }
    );

    if (!error) {
      counts.numericalsImported++;
      existingNumKeys.add(key);
    }
  }

  // 4. Migrate mock_tests
  const { data: existingMocks } = await supabase
    .from("mock_tests")
    .select("client_id")
    .eq("user_id", user.id);
  const existingMockClients = new Set(
    (existingMocks ?? [])
      .map((m) => m.client_id)
      .filter((c): c is string => typeof c === "string" && c.length > 0)
  );

  for (const test of sanitized.mockTests) {
    const clientId = test.id
      ? `local-${test.id}`
      : `local-mock-${test.date}-${slugPart(test.testName)}`;
    if (mode === "merge" && existingMockClients.has(clientId)) {
      counts.mockTestsSkipped++;
      continue;
    }

    const totalMarks = Math.max(1, Number(test.totalMarks) || 100);
    const marksObtained = Math.min(
      totalMarks,
      Math.max(0, Number(test.marksObtained) || 0)
    );
    const attempted = Math.max(0, Math.round(test.questionsAttempted));
    const correct = Math.min(attempted, Math.max(0, Math.round(test.correctAnswers)));
    const incorrect = Math.min(
      attempted - correct,
      Math.max(0, Math.round(test.incorrectAnswers))
    );

    const { error } = await supabase.from("mock_tests").upsert(
      {
        user_id: user.id,
        client_id: clientId,
        test_name: test.testName,
        test_date: test.date || "2027-01-31",
        paper_or_subject: test.paperOrSubject || "Mixed Mock",
        marks_obtained: marksObtained,
        total_marks: totalMarks,
        questions_attempted: attempted,
        correct_answers: correct,
        incorrect_answers: incorrect,
        manual_accuracy:
          typeof test.manualAccuracy === "number" ? test.manualAccuracy : null,
        weak_subjects: (test.weakSubjects ?? []).filter((s) =>
          (SUBJECT_NAMES as string[]).includes(s)
        ),
        weak_topics: test.weakTopics,
        notes: test.notes ?? "",
      },
      { onConflict: "user_id,client_id", ignoreDuplicates: mode === "merge" }
    );

    if (!error) {
      counts.mockTestsImported++;
      existingMockClients.add(clientId);
    }
  }

  // 5. Migrate revision_records
  const { data: existingRevs } = await supabase
    .from("revision_records")
    .select("client_id")
    .eq("user_id", user.id);
  const existingRevClients = new Set(
    (existingRevs ?? [])
      .map((r) => r.client_id)
      .filter((c): c is string => typeof c === "string" && c.length > 0)
  );

  for (const rev of sanitized.revisions) {
    const clientId = rev.id
      ? `local-${rev.id}`
      : `local-rev-${rev.scheduledDate}-${slugPart(rev.topic)}`;
    if (mode === "merge" && existingRevClients.has(clientId)) {
      counts.revisionsSkipped++;
      continue;
    }

    const { error } = await supabase.from("revision_records").upsert(
      {
        user_id: user.id,
        client_id: clientId,
        topic: rev.topic,
        subject: rev.subject as SubjectName | "Mixed / General",
        roadmap_topic_key: rev.roadmapId || null,
        scheduled_date: rev.scheduledDate || "2027-01-15",
        priority: rev.priority,
        revision_cycle: rev.revisionCycle === 2 ? 2 : 1,
        completed: Boolean(rev.completed),
        completed_at: rev.completedAt || null,
        notes: rev.notes ?? "",
      },
      { onConflict: "user_id,client_id", ignoreDuplicates: mode === "merge" }
    );

    if (!error) {
      counts.revisionsImported++;
      existingRevClients.add(clientId);
    }
  }

  // 6. Update preferences & mark migration timestamp
  const prefUpdate: Record<string, unknown> = {
    user_id: user.id,
    migrated_from_local_at: new Date().toISOString(),
  };

  if (mode === "overwrite" || applySettings) {
    prefUpdate.daily_study_target_minutes =
      sanitized.settings.dailyStudyTargetMinutes;
    prefUpdate.concept_target_minutes = sanitized.settings.conceptTargetMinutes;
    prefUpdate.numerical_target_minutes =
      sanitized.settings.numericalTargetMinutes;
    prefUpdate.pyq_target_minutes = sanitized.settings.pyqTargetMinutes;
    prefUpdate.revision_target_minutes =
      sanitized.settings.revisionTargetMinutes;
    prefUpdate.daily_pyq_target = sanitized.settings.dailyPyqTarget;
    prefUpdate.weekly_mock_question_target =
      sanitized.settings.weeklyMockQuestionTarget;
    prefUpdate.prep_start_date = sanitized.settings.prepStartDate;
    prefUpdate.exam_target_label = sanitized.settings.examTargetLabel;
    prefUpdate.exam_target_date = sanitized.settings.examTargetDate || null;
    prefUpdate.theme = sanitized.settings.theme;
    prefUpdate.gemini_model = sanitized.settings.geminiModel;
  }

  await supabase
    .from("user_preferences")
    .upsert(prefUpdate, { onConflict: "user_id" });

  const payload = await loadUserTrackerPayload(supabase, user);

  return {
    ok: true,
    counts,
    payload,
  };
}
